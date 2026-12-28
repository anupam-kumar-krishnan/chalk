import { fail, getRole, getUser, sql } from "@/lib/files";

type Ctx = { params: Promise<{ id: string }> };
type User = NonNullable<Awaited<ReturnType<typeof getUser>>>;

// everyone who can edit this file, except you
async function people(id: string, me: User) {
  const rows = await sql`
    select u.id, u.name, u.email, u."emailVerified" from "user" u
    where u.id = (select owner_id from files where id = ${id})
       or (u."emailVerified" and lower(u.email) in
           (select email from file_editors where file_id = ${id}))`;
  const allowed = await Promise.all(
    rows.map(async (u) => u.id !== me.id && !!(await getRole(id, u as User))),
  );
  return rows.filter((_, i) => allowed[i]);
}

export async function GET(_: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const user = await getUser();
  if (!user || !(await getRole(id, user))) return fail(404, "File not found.");
  const list = await people(id, user);
  return Response.json(
    list.map((p) => ({ id: p.id, name: p.name || p.email })),
  );
}

export async function POST(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const user = await getUser();
  if (!user || !(await getRole(id, user))) return fail(404, "File not found.");
  const { userId } = await req.json();
  if (!(await people(id, user)).some((p) => p.id === userId))
    return fail(400, "That person can't open this file.");
  // one unread notice per person and file, so repeat mentions don't pile up
  await sql`
    insert into notifications (user_id, file_id, actor_name)
    select ${userId}, ${id}::uuid, ${user.name || user.email}
    where not exists (select 1 from notifications
      where user_id = ${userId} and file_id = ${id}::uuid and not read)`;
  return Response.json({ ok: true });
}
