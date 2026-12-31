import { createCipheriv, createDecipheriv, randomBytes } from "crypto";
import { sql } from "@/lib/files";

function key() {
  const k = Buffer.from(process.env.NOTES_KEY ?? "", "base64");
  if (k.length !== 32) throw new Error("NOTES_KEY is missing or invalid");
  return k;
}

function encrypt(content: unknown) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const data = Buffer.concat([
    cipher.update(JSON.stringify(content)),
    cipher.final(),
  ]);
  return {
    enc: Buffer.concat([iv, cipher.getAuthTag(), data]).toString("base64"),
  };
}

export function decrypt(content: any) {
  if (typeof content?.enc !== "string") return content;
  const raw = Buffer.from(content.enc, "base64");
  const d = createDecipheriv("aes-256-gcm", key(), raw.subarray(0, 12));
  d.setAuthTag(raw.subarray(12, 28));
  return JSON.parse(
    Buffer.concat([d.update(raw.subarray(28)), d.final()]).toString(),
  );
}

// read, change and save content, encrypted if the file is private
export async function rewrite(
  id: string,
  change: (old: any) => any,
  touch = true,
) {
  for (let i = 0; i < 5; i++) {
    const [file] = await sql`
      select content, is_private as "isPrivate" from files where id = ${id}`;
    if (!file) return false;
    const next = change(decrypt(file.content));
    const stored = next && file.isPrivate ? encrypt(next) : next;
    const old = file.content ? JSON.stringify(file.content) : null;
    const rows = await sql`
      update files set
        content = ${stored ? JSON.stringify(stored) : null}::jsonb,
        updated_at = case when ${touch}::boolean then now() else updated_at end
      where id = ${id} and is_private = ${file.isPrivate}
        and content is not distinct from ${old}::jsonb
      returning 1`;
    if (rows.length) return true; // otherwise someone else saved first: retry
  }
  return false;
}
