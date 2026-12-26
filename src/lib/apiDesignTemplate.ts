import type { Shape } from "@/lib/types";

const blue = "#60a5fa",
  yellow = "#facc15",
  violet = "#a78bfa",
  pink = "#FF4D6D",
  green = "#4ade80",
  gray = "#9ca3af";

// [id, icon, title, subtitle, color]
const steps = [
  ["client", "desktop", "Client", "Web and mobile apps", blue],
  ["gateway", "gateway", "API gateway", "Routing and rate limits", yellow],
  ["auth", "settings", "Auth service", "Checks who is calling", violet],
  ["orders", "file", "Orders service", "Business rules", pink],
  ["db", "database", "Orders database", "Stores every order", green],
] as const;

// text on each arrow, between one box and the next
const links = ["HTTPS request", "verify token", "allowed", "read and write"];

const W = 420,
  H = 80,
  STEP = 128; // box height plus the space for an arrow

export const shapes: Shape[] = [
  ...steps.flatMap(([id, ic, label, about, color], i) => {
    const y = i * STEP;
    return [
      // the box comes first so everything else is drawn on top of it
      { id, kind: "rect", x: 0, y, w: W, h: H, color, fill: "pastel" },
      {
        id: `${id}-icon`,
        kind: "icon",
        text: ic,
        x: 16,
        y: y + 16,
        w: 48,
        h: 48,
        color,
        fill: "pastel",
      },
      // for text shapes, h is the font size
      {
        id: `${id}-title`,
        kind: "text",
        text: label,
        x: 80,
        y: y + 16,
        w: 0,
        h: 18,
        color,
      },
      {
        id: `${id}-about`,
        kind: "text",
        text: about,
        x: 80,
        y: y + 46,
        w: 0,
        h: 14,
        color: gray,
      },
    ] as Shape[];
  }),
  ...links.flatMap((text, i) => {
    const y = i * STEP + H;
    return [
      {
        id: `a-${i}`,
        kind: "arrow",
        x: W / 2,
        y: y + 6,
        w: 0,
        h: 36,
        color: gray,
      },
      {
        id: `n-${i}`,
        kind: "text",
        text,
        x: W / 2 + 14,
        y: y + 16,
        w: 0,
        h: 13,
        color: gray,
      },
    ] as Shape[];
  }),
];

export const bounds = { x: -20, y: -20, w: W + 40, h: 4 * STEP + H + 40 };

export const title = "API design";

export const html = `
<br />
<h2>Orders API</h2>
<p>Lets the web and mobile apps create and track orders.</p>
<h2>Authentication</h2>
<p>Send a bearer token with every request.</p>
<h2>Endpoints</h2>
<ul>
<li><p><code>GET /orders</code> lists your orders.</p></li>
<li><p><code>POST /orders</code> creates an order.</p></li>
<li><p><code>PATCH /orders/:id</code> updates an order.</p></li>
<li><p><code>DELETE /orders/:id</code> cancels an order.</p></li>
</ul>
<h2>Example response</h2>
<pre><code>{
  "id": "ord_1024",
  "status": "paid",
  "total": 1499,
  "currency": "INR"
}</code></pre>
<h2>Errors</h2>
<ul>
<li><p><strong>400:</strong> invalid input.</p></li>
<li><p><strong>401:</strong> not signed in.</p></li>
<li><p><strong>404:</strong> order not found.</p></li>
<li><p><strong>429:</strong> too many requests.</p></li>
</ul>
<h2>Rate limits</h2>
<p>100 requests per minute for each user.</p>
<br/>
`;
