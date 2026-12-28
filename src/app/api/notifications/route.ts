import { fail, getUser, sql } from "@/lib/files";

export async function GET() {
  const user = await getUser();
  if (!user) return fail(401, "Sign in again.");
  const email = user.emailVerified ? user.email.toLowerCase() : null;
  // hides notices for files you can no longer open
  const rows = await sql`
    select n.id, n.file_id as "fileId", n.actor_name as actor, n.read, f.title
    from notifications n join files f on f.id = n.file_id
    where n.user_id = ${user.id}
      and (f.owner_id = ${user.id} or (not f.is_private and f.id in
          (select file_id from file_editors where email = ${email})))
    order by n.created_at desc limit 20`;
  return Response.json(rows);
}

export async function PATCH() {
  const user = await getUser();
  if (!user) return fail(401, "Sign in again.");
  await sql`update notifications set read = true where user_id = ${user.id}`;
  return Response.json({ ok: true });
}
