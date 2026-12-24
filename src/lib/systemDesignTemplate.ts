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
  fill = "pastel",
) =>
  ({ id, kind: "icon", text, label, x, y, w: 48, h: 48, color, fill }) as Shape;
// arrow from (x1,y1) to (x2,y2)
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

const services = [
  ["cart", "queue", "Cart", 0, gray],
  ["inventory", "package", "Inventory", 100, green],
  ["orders", "file", "Orders", 200, yellow],
  ["payment", "card", "Payment", 320, pink],
] as const;

export const shapes: Shape[] = [
  icon("client", "desktop", "Client", 0, 200, blue),
  icon("gateway", "gateway", "API Gateway", 160, 200, yellow, "shadow"),
  icon("checkout", "settings", "Checkout", 320, 200, red),
  arrow("a-client", 56, 224, 152, 224),
  arrow("a-gateway", 216, 224, 312, 224),
  ...services.flatMap(([id, ic, label, y, color]) => [
    icon(id, ic, label, 560, y, color),
    icon(`${id}-db`, "database", `${label} DB`, 720, y, color, "solid"),
    arrow(`a-${id}`, 376, 224, 550, y + 24),
    arrow(`a-${id}-db`, 616, y + 24, 712, y + 24),
  ]),
  arrow("a-status", 584, 314, 584, 272),
  note("n-status", "paid / failed", 594, 284),
  icon("provider", "globe", "Razorpay / Stripe", 560, 450, blue),
  arrow("a-charge", 570, 394, 570, 442),
  arrow("a-webhook", 598, 442, 598, 394),
  note("n-charge", "charge", 520, 410),
  note("n-webhook", "signed webhook", 610, 410),
];

export const bounds = { x: -30, y: -20, w: 840, h: 550 };

export const title = "E-commerce checkout";

export const html = `
<br/>

<h2>Goal</h2>
<p>Let a customer pay for a cart without overselling stock or charging twice.</p>
<h2>Components</h2>
<ul>
<li><p><strong>API Gateway:</strong> authentication, rate limits and routing.</p></li>
<li><p><strong>Checkout:</strong> coordinates the steps below.</p></li>
<li><p><strong>Cart, Inventory, Orders, Payment:</strong> each owns its own database.</p></li>
<li><p><strong>Razorpay / Stripe:</strong> external payment provider.</p></li>
</ul>
<h2>Flow</h2>
<ol>
<li><p>The client sends <code>POST /checkout</code> with an idempotency key.</p></li>
<li><p>Checkout reads the cart and calculates the price on the server.</p></li>
<li><p>Inventory reserves the stock for a limited time.</p></li>
<li><p>Orders creates a <em>pending</em> order.</p></li>
<li><p>Payment starts the charge with the provider.</p></li>
<li><p>The provider sends a signed webhook with the result.</p></li>
<li><p>Payment marks the order paid or failed.</p></li>
</ol>
<h2>Failure handling</h2>
<ul>
<li><p>Release reserved stock if payment fails or times out.</p></li>
<li><p>Verify webhook signatures and ignore duplicate events.</p></li>
<li><p>Reconcile with the provider if a webhook never arrives.</p></li>
</ul>
<h2>Security</h2>
<p>Card details go straight to the provider’s SDK. Your servers never see them.</p>

<br/>
`;
