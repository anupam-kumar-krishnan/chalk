import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import WorkspaceGate from "@/components/WorkspaceGate";

export default async function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  return (
    <Suspense>
      <WorkspaceGate>{children}</WorkspaceGate>
    </Suspense>
  );
}
