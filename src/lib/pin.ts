import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { sql } from "@/lib/files";

const NAME = "pin-unlock";
const MINUTES = 15;

const sign = (userId: string, expires: string) => {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret) throw new Error("BETTER_AUTH_SECRET is missing");
  return createHmac("sha256", secret)
    .update(`pin:${userId}:${expires}`)
    .digest("hex");
};

export async function unlock(userId: string) {
  const expires = String(Date.now() + MINUTES * 60_000);
  (await cookies()).set(NAME, `${expires}.${sign(userId, expires)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MINUTES * 60,
  });
}

export async function lock() {
  (await cookies()).delete(NAME);
}

export async function isUnlocked(userId: string) {
  const value = (await cookies()).get(NAME)?.value ?? "";
  const [expires, signature = ""] = value.split(".");
  if (!(Number(expires) > Date.now())) return false;
  const a = Buffer.from(signature);
  const b = Buffer.from(sign(userId, expires));
  return a.length === b.length && timingSafeEqual(a, b);
}

// true if this is your private file and you haven't unlocked
export async function isLocked(fileId: string, userId: string) {
  const [file] = await sql`
    select 1 from files
    where id = ${fileId} and owner_id = ${userId} and is_private`;
  if (!file) return false;
  if (!(await isUnlocked(userId))) return true;
  await unlock(userId);
  return false;
}
