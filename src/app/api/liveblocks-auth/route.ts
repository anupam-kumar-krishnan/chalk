import { Liveblocks } from "@liveblocks/node";
import { fail, getRole, getUser } from "@/lib/files";

const COLORS = [
  "#ff4d6d",
  "#4da3ff",
  "#3ddc84",
  "#ffd23f",
  "#b388ff",
  "#ff9f45",
];

// gives a Liveblocks token only to the file's owner and invited editors
export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return fail(401, "Sign in again.");

  const { room } = await req.json();
  const id = typeof room === "string" ? room.replace(/^file:/, "") : "";
  if (!(await getRole(id, user))) return fail(403, "No access to this file.");

  const hash = [...user.id].reduce((n, c) => n + c.charCodeAt(0), 0);
  const liveblocks = new Liveblocks({
    secret: process.env.LIVEBLOCKS_SECRET_KEY!,
  });
  const session = liveblocks.prepareSession(user.id, {
    userInfo: {
      name: user.name || user.email,
      color: COLORS[hash % COLORS.length],
    },
  });
  session.allow(`file:${id}`, session.FULL_ACCESS);
  const { status, body } = await session.authorize();
  return new Response(body, { status });
}
