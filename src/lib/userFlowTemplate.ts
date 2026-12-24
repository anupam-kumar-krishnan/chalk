import type { Shape } from "@/lib/types";

const blue = "#60a5fa",
  yellow = "#facc15",
  red = "#f87171",
  green = "#4ade80",
  pink = "#FF4D6D",
  gray = "#9ca3af";

const icon = (
  id: string,
  text: string,
  label: string,
  x: number,
  y: number,
  color: string,
) =>
  ({
    id,
    kind: "icon",
    text,
    label,
    x,
    y,
    w: 48,
    h: 48,
    color,
    fill: "pastel",
  }) as Shape;
const arrow = (id: string, x1: number, y1: number, x2: number, y2: number) =>
  ({
    id,
    kind: "arrow",
    x: x1,
    y: y1,
    w: x2 - x1,
    h: y2 - y1,
    color: gray,
  }) as Shape;
const note = (id: string, text: string, x: number, y: number) =>
  ({ id, kind: "text", text, x, y, w: 0, h: 12, color: gray }) as Shape;

export const shapes: Shape[] = [
  icon("visit", "globe", "Visit site", 0, 0, blue),
  icon("signup", "user", "Sign up", 180, 0, yellow),
  icon("verify", "mail", "Verify email", 360, 0, red),
  icon("signin", "lock", "Sign in", 540, 0, green),
  icon("dashboard", "desktop", "Dashboard", 540, 180, blue),
  icon("newfile", "file", "New file", 360, 180, pink),
  icon("edit", "api", "Write and draw", 180, 180, yellow),
  icon("invite", "bell", "Invite editor", 0, 180, red),
  icon("join", "user", "Editor joins", 0, 340, green),
  icon("upgrade", "card", "Upgrade to Pro", 360, 340, pink),
  arrow("a1", 56, 24, 172, 24),
  arrow("a2", 236, 24, 352, 24),
  arrow("a3", 416, 24, 532, 24),
  arrow("a4", 564, 74, 564, 172),
  arrow("a5", 532, 204, 416, 204),
  arrow("a6", 352, 204, 236, 204),
  arrow("a7", 172, 204, 56, 204),
  arrow("a8", 24, 254, 24, 332),
  arrow("a9", 384, 254, 384, 332),
  arrow("a10", 416, 356, 538, 244),
  note("n1", "limit reached", 394, 284),
  note("n2", "more files", 486, 308),
];

export const bounds = { x: -50, y: -20, w: 690, h: 450 };

export const title = "User flow";

export const html = `
<br/>

<h2>Goal</h2>
<p>Take a new visitor to their first shared file with as few steps as possible.</p>
<h2>Main path</h2>
<ol>
<li><p>The visitor lands on the site.</p></li>
<li><p>They sign up and verify their email.</p></li>
<li><p>They sign in and reach the dashboard.</p></li>
<li><p>They create a file, then write and draw.</p></li>
<li><p>They invite an editor, who joins from the email link.</p></li>
</ol>
<h2>Branches</h2>
<ul>
<li><p><strong>File limit reached:</strong> offer Upgrade to Pro, then return to the dashboard.</p></li>
<li><p><strong>Google sign-in:</strong> the email is already verified, so skip that step.</p></li>
</ul>
<h2>Edge cases</h2>
<ul>
<li><p>The verification email doesn’t arrive: offer to resend it.</p></li>
<li><p>The invite is opened with a different account: ask them to switch.</p></li>
</ul>
`;
