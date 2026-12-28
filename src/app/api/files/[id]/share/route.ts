import { fail, getRole, getUser, sql } from "@/lib/files";

type Ctx = { params: Promise<{ id: string }> };

async function owner(ctx: Ctx) {
  const { id } = await ctx.params;
  const user = await getUser();
  return user && (await getRole(id, user)) === "owner" ? id : null;
}

export async function POST(_: Request, ctx: Ctx) {
  const id = await owner(ctx);
  if (!id) return fail(403, "Only the owner can share this file.");
  const [file] = await sql`
    update files set share_token = coalesce(share_token, gen_random_uuid())
    where id = ${id} returning share_token as token`;
  return Response.json(file);
}

export async function DELETE(_: Request, ctx: Ctx) {
  const id = await owner(ctx);
  if (!id) return fail(403, "Only the owner can turn off the link.");
  await sql`update files set share_token = null where id = ${id}`;
  return Response.json({ ok: true });
}
