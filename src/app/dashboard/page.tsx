import { Suspense } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import DashboardView from "@/components/DashboardView";
import VerifiedToast from "@/components/VerifiedToast";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    // keep the error from an expired or invalid verification link
    const { error } = await searchParams;
    redirect(error ? `/login?error=${encodeURIComponent(error)}` : "/login");
  }

  const collapsed =
    (await cookies()).get("sidebar-collapsed")?.value === "true";

  return (
    <div className="dashboard-scroll contents">
      <DashboardView defaultCollapsed={collapsed} />
      <Suspense fallback={null}>
        <VerifiedToast />
      </Suspense>
    </div>
  );
}
