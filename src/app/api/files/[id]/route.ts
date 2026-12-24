import { fail, getRole, getUser, sql } from "@/lib/files";

type Ctx = { params: Promise<{ id: string }> };

async function access(ctx: Ctx) {
  const { id } = await ctx.params;
  const user = await getUser();
  return { id, role: user ? await getRole(id, user) : null };
}

export async function GET(_: Request, ctx: Ctx) {
  const { id, role } = await access(ctx);
  if (!role) return fail(404, "File not found.");
  const [file] = await sql`
    select id, title, content, updated_at from files where id = ${id}`;
  return Response.json(file);
}

// rename and/or save content; both update "last edited"
export async function PATCH(req: Request, ctx: Ctx) {
  const { id, role } = await access(ctx);
  if (!role) return fail(404, "File not found.");
  const body = await req.json();
  const title =
    typeof body.title === "string" ? body.title.trim().slice(0, 120) || null : null;
  const content =
    body.content === undefined ? null : JSON.stringify(body.content);
  if (title === null && content === null) return fail(400, "Nothing to save.");
  await sql`
    update files set
      title = coalesce(${title}, title),
      content = coalesce(${content}::jsonb, content),
      updated_at = now()
    where id = ${id}`;
  return Response.json({ ok: true });
}

export async function DELETE(_: Request, ctx: Ctx) {
  const { id, role } = await access(ctx);
  if (role !== "owner") return fail(403, "Only the owner can delete this file.");
  await sql`delete from files where id = ${id}`;
  return Response.json({ ok: true });
}
