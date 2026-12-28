import { notFound } from "next/navigation";
import { sql } from "@/lib/files";
import Viewer from "./Viewer";

export const dynamic = "force-dynamic"; // turning a link off takes effect at once
export const metadata = { robots: { index: false, follow: false } };

export default async function Page({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(token)) notFound();
  const [file] = await sql`
    select title, content from files
    where share_token = ${token}::uuid and not is_private and not archived`;
  if (!file) notFound();
  return <Viewer title={file.title} content={file.content ?? {}} />;
}
