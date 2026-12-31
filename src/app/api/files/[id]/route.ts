import { fail, getAccess, getRole, getUser, sql } from "@/lib/files";
import { isLocked } from "@/lib/pin";
import { decrypt, rewrite } from "@/lib/crypt";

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
  if (await isLocked(id, user!.id)) return fail(423, "Unlock with your PIN.");
  const [file] = await sql`
    select id, title, content, updated_at from files where id = ${id}`;
  return Response.json({ ...file, content: decrypt(file.content), role });
}

export async function PATCH(req: Request, ctx: Ctx) {
  const { id, role } = await access(ctx);
  if (!role) return fail(404, "File not found.");
  const user = await getUser();
  if (await isLocked(id, user!.id)) return fail(423, "Unlock with your PIN.");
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
    if (isPrivate !== undefined) await rewrite(id, (c) => c, false);
    return Response.json({ ok: true });
  }

  // Kanban cards are saved on their own, leaving the rest of the content alone
    if (Array.isArray(body.kanban)) {
      const ok = await rewrite(id, (old) => ({ ...old, kanban: body.kanban }));
      return ok
        ? Response.json({ ok })
        : fail(409, "Couldn't save. Try again.");
    }

    const title =
      typeof body.title === "string"
        ? body.title.trim().slice(0, 120) || null
        : null;
    if (title === null && body.content === undefined)
      return fail(400, "Nothing to save.");
    if (body.content !== undefined) {
      const ok = await rewrite(id, (old) =>
        old?.kanban ? { kanban: old.kanban, ...body.content } : body.content,
      );
      if (!ok) return fail(409, "Couldn't save. Try again.");
    }
    if (title !== null)
      await sql`update files set title = ${title}, updated_at = now() where id = ${id}`;
    return Response.json({ ok: true });
}

export async function DELETE(_: Request, ctx: Ctx) {
  const { id, role } = await access(ctx);
  if (role !== "owner")
    return fail(403, "Only the owner can delete this file.");
  const user = await getUser();
  if (await isLocked(id, user!.id)) return fail(423, "Unlock with your PIN.");
  await sql`delete from files where id = ${id}`;
  return Response.json({ ok: true });
}
