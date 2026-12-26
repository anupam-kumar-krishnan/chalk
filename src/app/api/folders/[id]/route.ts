import { fail, getUser, sql } from "@/lib/files";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  const user = await getUser();
  if (!user) return fail(401, "Sign in again.");
  const { id } = await ctx.params;
  const { name } = await req.json();
  const clean = typeof name === "string" ? name.trim().slice(0, 60) : "";
  if (!clean) return fail(400, "Enter a name.");
  const [folder] = await sql`
    update folders set name = ${clean}
    where id = ${id} and owner_id = ${user.id}
    returning id`;
  return folder ? Response.json(folder) : fail(404, "Space not found.");
}

// subfolders are deleted too; files are kept and leave the space
export async function DELETE(_: Request, ctx: Ctx) {
  const user = await getUser();
  if (!user) return fail(401, "Sign in again.");
  const { id } = await ctx.params;
  const [folder] = await sql`
    delete from folders
    where id = ${id} and owner_id = ${user.id}
    returning id`;
  return folder ? Response.json(folder) : fail(404, "Space not found.");
}
