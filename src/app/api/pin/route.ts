import { randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { fail, getUser, sql } from "@/lib/files";
import { isUnlocked, lock, unlock } from "@/lib/pin";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

const hashPin = (pin: string, salt = randomBytes(16).toString("hex")) =>
  `${salt}:${scryptSync(pin, salt, 32).toString("hex")}`;

export async function GET() {
  const user = await getUser();
  if (!user) return fail(401, "Sign in again.");
  const [row] = await sql`select 1 from pins where user_id = ${user.id}`;
  return Response.json({
    hasPin: !!row,
    unlocked: !!row && (await isUnlocked(user.id)),
  });
}

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return fail(401, "Sign in again.");
  const { pin } = await req.json().catch(() => ({}));
  if (typeof pin !== "string" || !/^\d{4}$/.test(pin))
    return fail(400, "Enter 4 digits.");

  // first time: create the PIN
  const created = await sql`
    insert into pins (user_id, hash) values (${user.id}, ${hashPin(pin)})
    on conflict do nothing returning 1`;

  if (!created.length) {
    // count the try before checking, so parallel guesses can't skip the limit
    const [row] = await sql`
      update pins set
        failed = case when failed >= 5 then 1 else failed + 1 end,
        locked_until = case when failed = 4 then now() + interval '15 minutes' end
      where user_id = ${user.id}
        and (locked_until is null or locked_until < now())
      returning hash`;
    if (!row) return fail(429, "Too many tries. Wait 15 minutes.");
    const salt = row.hash.split(":")[0];
    if (
      !timingSafeEqual(Buffer.from(hashPin(pin, salt)), Buffer.from(row.hash))
    )
      return fail(401, "Wrong PIN.");
    await sql`update pins set failed = 0, locked_until = null where user_id = ${user.id}`;
  }

  await unlock(user.id);
  return Response.json({ ok: true });
}

export async function DELETE() {
  await lock();
  return Response.json({ ok: true });
}

export async function PUT(req: Request) {
  const data = await auth.api.getSession({ headers: await headers() });
  if (!data) return fail(401, "Sign in again.");
  if (Date.now() - new Date(data.session.createdAt).getTime() > 5 * 60_000)
    return fail(403, "Sign in again to reset your PIN.");
  const { pin } = await req.json().catch(() => ({}));
  if (typeof pin !== "string" || !/^\d{4}$/.test(pin))
    return fail(400, "Enter 4 digits.");
  await sql`
    update pins set hash = ${hashPin(pin)}, failed = 0, locked_until = null
    where user_id = ${data.user.id}`;
  await unlock(data.user.id);
  return Response.json({ ok: true });
}