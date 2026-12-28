import nodemailer from "nodemailer";
import { fail, getRole, getUser, sql } from "@/lib/files";
import { inviteEmail } from "@/lib/inviteEmail";

const mailer = nodemailer.createTransport({
  service: "gmail",
  auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD },
});

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const user = await getUser();
  if (!user || (await getRole(id, user)) !== "owner")
    return fail(403, "Only the owner can invite editors.");
  const { email } = await req.json();
  if (
    typeof email !== "string" ||
    !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email.trim())
  )
    return fail(400, "Enter a valid email address.");
  const to = email.trim().toLowerCase();

  await sql`
    insert into file_editors (file_id, email)
    values (${id}, ${to})
    on conflict do nothing`;
  const [file] = await sql`select title from files where id = ${id}`;
  const link = `${new URL("/workspace", process.env.BETTER_AUTH_URL)}?id=${id}`;

  try {
    await mailer.sendMail({
      from: `Chalk <${process.env.GMAIL_USER}>`,
      to,
      ...inviteEmail({
        inviter: user.name || user.email,
        title: file.title,
        to,
        link,
      }),
    });
    return Response.json({ sent: true });
  } catch (e) {
    console.error("Invite email failed", e);
    return Response.json({ sent: false, link });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const user = await getUser();
  if (!user || (await getRole(id, user)) !== "owner")
    return fail(403, "Only the owner can remove people.");
  const { email } = await req.json();
  if (typeof email !== "string") return fail(400, "Choose who to remove.");
  await sql`
    delete from file_editors
    where file_id = ${id} and email = ${email.toLowerCase()}`;
  return Response.json({ ok: true });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const user = await getUser();
  if (!user || (await getRole(id, user)) !== "owner")
    return fail(403, "Only the owner can change permissions.");
  const { email, role } = await req.json();
  if (typeof email !== "string" || (role !== "editor" && role !== "viewer"))
    return fail(400, "Choose a valid permission.");
  await sql`
    update file_editors set role = ${role}
    where file_id = ${id} and email = ${email.toLowerCase()}`;
  return Response.json({ ok: true });
}
