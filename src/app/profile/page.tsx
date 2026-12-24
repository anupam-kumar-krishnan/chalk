import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { sql } from "@/lib/files";
import DashboardView from "@/components/DashboardView";
import ProfileView from "@/components/ProfileView";

export default async function Page() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const { id, name, email, image } = session.user;
  const [row] = await sql`select plan from "user" where id = ${id}`;

  return (
    <DashboardView>
      <ProfileView
        name={name}
        email={email}
        image={image ?? null}
        plan={row?.plan === "pro" ? "pro" : "free"}
      />
    </DashboardView>
  );
}
