import { fail, getUser, sql } from "@/lib/files";
import { isUnlocked } from "@/lib/pin";

const LIMIT = 3;

export async function GET() {
  const user = await getUser();
  if (!user) return fail(401, "Sign in again.");
  const email = user.emailVerified ? user.email.toLowerCase() : null;
  const files = await sql`
    select id, title, updated_at, is_private as "isPrivate",
      folder_id as "folderId",
      owner_id = ${user.id} as "isOwner",
      -- new: the owner's name, only for files shared with you
      case when owner_id <> ${user.id} then
        (select coalesce(nullif(o.name, ''), o.email)
         from "user" o where o.id = files.owner_id)
      end as "ownerName",
      owner_id <> ${user.id} and exists (
        select 1 from file_editors
        where file_id = files.id and email = ${email} and role = 'viewer'
      ) as "isViewer",
      owner_id = ${user.id} and archived as archived,
      case when owner_id = ${user.id} then
        (select json_agg(json_build_object('email', e.email, 'name', u.name, 'role', e.role)
                         order by e.email)
         from file_editors e
         left join "user" u on lower(u.email) = e.email and u."emailVerified"
         where e.file_id = files.id)
      end as invitees
    from files
    where owner_id = ${user.id}
       or (not is_private and id in
           (select file_id from file_editors where email = ${email}))
    order by updated_at desc`;
  const open = await isUnlocked(user.id);
  return Response.json(
    files.map((f) =>
      f.isPrivate && f.isOwner && !open ? { ...f, title: "Locked note" } : f,
    ),
  );
}

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return fail(401, "Sign in again.");
  // no body means the file isn't in any space
  const { folderId = null } = await req.json().catch(() => ({}));
  if (folderId) {
    const [folder] = await sql`
      select 1 from folders where id = ${folderId} and owner_id = ${user.id}`;
    if (!folder) return fail(404, "Space not found.");
  }
  // the lock stops two quick clicks from going over the limit
  const [, rows] = await sql.transaction([
    sql`select pg_advisory_xact_lock(hashtext(${user.id}))`,
    sql`insert into files (owner_id, folder_id)
        select ${user.id}, ${folderId}::uuid
        where (select count(*) from files where owner_id = ${user.id}) < ${LIMIT}
        returning id`,
  ]);
  return rows[0] ? Response.json(rows[0]) : fail(403, "File limit reached.");
}
