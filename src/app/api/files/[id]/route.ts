import { fail, getAccess, getRole, getUser, sql } from "@/lib/files";

type Ctx = { params: Promise<{ id: string }> };

async function access(ctx: Ctx) {
  const { id } = await ctx.params;
  const user = await getUser();
  return { id, role: user ? await getRole(id, user) : null };
}

export async function GET(_: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const user = await getUser();
  const role = user ? await getAccess(id, user) : null;
  if (!role) return fail(404, "File not found.");
  const [file] = await sql`
    select id, title, content, updated_at from files where id = ${id}`;
  return Response.json({ ...file, role });
}

export async function PATCH(req: Request, ctx: Ctx) {
  const { id, role } = await access(ctx);
  if (!role) return fail(404, "File not found.");
  const body = await req.json();

  // private, archive and space: owner only, "last edited" stays the same
  const { isPrivate, archived, folderId } = body;
  if ([isPrivate, archived, folderId].some((v) => v !== undefined)) {
    if (role !== "owner") return fail(403, "Only the owner can do that.");
    if (folderId) {
      const [folder] = await sql`
        select 1 from folders where id = ${folderId}
          and owner_id = (select owner_id from files where id = ${id})`;
      if (!folder) return fail(404, "Space not found.");
    }
    await sql`
      update files set
        is_private = coalesce(${isPrivate ?? null}::boolean, is_private),
        archived = coalesce(${archived ?? null}::boolean, archived),
        folder_id = case when ${folderId !== undefined}::boolean
          then ${folderId ?? null}::uuid else folder_id end
      where id = ${id}`;
    return Response.json({ ok: true });
  }

  // Kanban cards are saved on their own, leaving the rest of the content alone
  if (Array.isArray(body.kanban)) {
    await sql`
      update files set
        content = jsonb_set(coalesce(content, '{}'::jsonb), '{kanban}', ${JSON.stringify(body.kanban)}::jsonb),
        updated_at = now()
      where id = ${id}`;
    return Response.json({ ok: true });
  }

  // rename and/or save content
  const title =
    typeof body.title === "string"
      ? body.title.trim().slice(0, 120) || null
      : null;
  const content =
    body.content === undefined ? null : JSON.stringify(body.content);
  if (title === null && content === null) return fail(400, "Nothing to save.");
  // a doc or canvas save doesn't include the cards, so carry the stored ones over
  await sql`
    update files set
      title = coalesce(${title}, title),
      content = case when ${content}::jsonb is null then content
        else jsonb_strip_nulls(jsonb_build_object('kanban', content->'kanban'))
          || ${content}::jsonb end,
      updated_at = now()
    where id = ${id}`;
  return Response.json({ ok: true });
}

export async function DELETE(_: Request, ctx: Ctx) {
  const { id, role } = await access(ctx);
  if (role !== "owner")
    return fail(403, "Only the owner can delete this file.");
  await sql`delete from files where id = ${id}`;
  return Response.json({ ok: true });
}
