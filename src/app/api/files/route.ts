import { fail, getUser, sql } from "@/lib/files";

const LIMIT = 3;

export async function GET() {
  const user = await getUser();
  if (!user) return fail(401, "Sign in again.");
  const email = user.emailVerified ? user.email.toLowerCase() : null;
  const files = await sql`
    select id, title, updated_at, owner_id = ${user.id} as "isOwner"
    from files
    where owner_id = ${user.id}
       or id in (select file_id from file_editors where email = ${email})
    order by updated_at desc`;
  return Response.json(files);
}

export async function POST() {
  const user = await getUser();
  if (!user) return fail(401, "Sign in again.");
  // the lock stops two quick clicks from going over the limit
  const [, rows] = await sql.transaction([
    sql`select pg_advisory_xact_lock(hashtext(${user.id}))`,
    sql`insert into files (owner_id)
        select ${user.id}
        where (select count(*) from files where owner_id = ${user.id}) < ${LIMIT}
        returning id`,
  ]);
  return rows[0] ? Response.json(rows[0]) : fail(403, "File limit reached.");
}
