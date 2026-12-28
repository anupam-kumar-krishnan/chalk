import { notFound, redirect } from "next/navigation";
import { getAccess, getUser, sql } from "@/lib/files";
import Viewer from "@/app/view/[token]/Viewer";

export const dynamic = "force-dynamic";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getUser();
  if (!user) redirect(`/workspace?id=${id}`);
  const role = await getAccess(id, user);
  if (!role) notFound();
  if (role !== "viewer") redirect(`/workspace?id=${id}`);
  const [file] = await sql`
    select title, content from files where id = ${id}`;
  return <Viewer title={file.title} content={file.content ?? {}} />;
}
