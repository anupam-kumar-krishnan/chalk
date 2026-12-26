import { neon } from "@neondatabase/serverless";
import { headers } from "next/headers";
import { auth } from "@/lib/auth"; // your better-auth server instance

export const sql = neon(process.env.DATABASE_URL!);

export async function getUser() {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user ?? null;
}

/** "owner", "editor" or null (no access / no such file) */
export async function getRole(
  id: string,
  user: { id: string; email: string; emailVerified: boolean },
) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const email = user.emailVerified ? user.email.toLowerCase() : null;
  // editors lose access while a file is private
  const [row] = await sql`
    select case when f.owner_id = ${user.id} then 'owner'
                when e.email is not null and not f.is_private then 'editor'
           end as role
    from files f
    left join file_editors e on e.file_id = f.id and e.email = ${email}
    where f.id = ${id}`;
  return (row?.role ?? null) as "owner" | "editor" | null;
}

export const fail = (status: number, error: string) =>
  Response.json({ error }, { status });
