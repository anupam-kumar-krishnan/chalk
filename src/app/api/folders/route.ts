import { fail, getUser, sql } from "@/lib/files";

export async function GET() {
  const user = await getUser();
  if (!user) return fail(401, "Sign in again.");
  const folders = await sql`
    select id, name, parent_id as "parentId" from folders
    where owner_id = ${user.id} order by name`;
  return Response.json(folders);
}

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return fail(401, "Sign in again.");
  const { name, parentId = null } = await req.json();
  const clean = typeof name === "string" ? name.trim().slice(0, 60) : "";
  if (!clean) return fail(400, "Enter a name.");
  const [folder] = await sql`
    insert into folders (owner_id, parent_id, name)
    select ${user.id}, ${parentId}::uuid, ${clean}
    where ${parentId}::uuid is null or exists
      (select 1 from folders where id = ${parentId}::uuid and owner_id = ${user.id})
    returning id`;
  return folder ? Response.json(folder) : fail(404, "Space not found.");
}
