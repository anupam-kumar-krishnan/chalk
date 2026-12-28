import { neon } from "@neondatabase/serverless";
import { headers } from "next/headers";
import { auth } from "@/lib/auth"; // your better-auth server instance

export const sql = neon(process.env.DATABASE_URL!);

export async function getUser() {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user ?? null;
}

type User = { id: string; email: string; emailVerified: boolean };

/** "owner", "editor", "viewer" or null. Use only where viewers are allowed. */
export async function getAccess(id: string, user: User) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const email = user.emailVerified ? user.email.toLowerCase() : null;
  // invitees lose access while a file is private
  const [row] = await sql`
    select case when f.owner_id = ${user.id} then 'owner'
                when not f.is_private then e.role
           end as role
    from files f
    left join file_editors e on e.file_id = f.id and e.email = ${email}
    where f.id = ${id}`;
  return (row?.role ?? null) as "owner" | "editor" | "viewer" | null;
}

/** "owner", "editor" or null. Viewers get null, so they can't edit. */
export async function getRole(id: string, user: User) {
  const role = await getAccess(id, user);
  return role === "viewer" ? null : role;
}

export const fail = (status: number, error: string) =>
  Response.json({ error }, { status });
