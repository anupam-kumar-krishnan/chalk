"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

const color = {
  b: "#60a5fa",
  y: "#facc15",
  r: "#ff4d6d",
  g: "#4ade80",
  p: "#a78bfa",
  s: "#9ca3af",
};
type C = keyof typeof color;

const icon = {
  screen: "M3 5h18v11H3zM9 20h6M12 16v4",
  net: "M12 4v7M12 11l-6 8M12 11l6 8",
  gear: "M12 8a4 4 0 100 8 4 4 0 000-8zM12 3v3M12 18v3M3 12h3M18 12h3",
  cart: "M3 7h18v10H3zM9 7v10M15 7v10",
  box: "M12 3l8 4v10l-8 4-8-4V7zM4 7l8 4 8-4M12 11v10",
  doc: "M6 3h9l4 4v14H6zM9 12h7M9 16h7",
  card: "M3 6h18v12H3zM3 10h18",
  db: "M5 6c0-4 14-4 14 0s-14 4-14 0v12c0 4 14 4 14 0V6M5 12c0 4 14 4 14 0",
  globe:
    "M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c-5 5-5 13 0 18 5-5 5-13 0-18",
  user: "M12 11a4 4 0 100-8 4 4 0 000 8zM5 21c0-9 14-9 14 0",
  mail: "M3 6h18v12H3zM3 7l9 7 9-7",
  lock: "M6 11h12v9H6zM8 11V8c0-5 8-5 8 0v3",
  code: "M8 7l-5 5 5 5M16 7l5 5-5 5",
  bell: "M6 17V11c0-8 12-8 12 0v6l2 1H4zM10 21h4",
};

// Coordinates follow the dashboard thumbnails.
type Label = [string, number, number];
const Labels = ({ items }: { items: Label[] }) =>
  items.map(([t, x, y], i) => (
    <text key={i} x={x} y={y} fontSize={4.5} fill="#9b9ca6">
      {t}
    </text>
  ));

const Lines = ({ d }: { d: string[] }) =>
  d.map((path) => (
    <path
      key={path}
      d={path}
      fill="none"
      stroke="#9b9ca6"
      strokeWidth={0.8}
      markerEnd="url(#tpl-tip)"
    />
  ));

// label, centre x, centre y, colour, icon
type Tile = [string, number, number, C, keyof typeof icon];
const Tiles = ({ items }: { items: Tile[] }) =>
  items.map(([label, x, y, c, i]) => (
    <g key={label}>
      <rect
        x={x - 9}
        y={y - 9}
        width={18}
        height={18}
        rx={4}
        fill={color[c]}
        fillOpacity={0.25}
      />
      <path
        d={icon[i]}
        transform={`translate(${x - 6} ${y - 6}) scale(.5)`}
        fill="none"
        stroke={color[c]}
        strokeWidth={2}
      />
      <text
        x={x}
        y={y + 16}
        textAnchor="middle"
        fontSize={4.5}
        fontWeight={600}
        fill="#ece9e2"
      >
        {label}
      </text>
    </g>
  ));

// title, subtitle, y, colour, icon
const api: [string, string, number, C, keyof typeof icon][] = [
  ["Client", "Web and mobile apps", 257, "b", "screen"],
  ["API gateway", "Routing and rate limits", 296, "y", "net"],
  ["Auth service", "Checks who is calling", 335, "p", "gear"],
  ["Orders service", "Business rules", 374, "r", "doc"],
  ["Orders database", "Stores every order", 413, "g", "db"],
];

// name, x, y, width, colour, members
const classes: [string, number, number, number, C, string[]][] = [
  [
    "Order",
    1148,
    298,
    73,
    "r",
    [
      "- orderId: string",
      "- items: List<OrderItem>",
      "+ addToCart(book: Book, qty: int): void",
    ],
  ],
  [
    "OrderItem",
    1240,
    298,
    57,
    "r",
    ["- book: Book", "- quantity: int", "+ getSubtotal(): double"],
  ],
  [
    "Book",
    1317,
    293,
    81,
    "b",
    [
      "# title: string",
      "# price: double",
      "# author: Author",
      "# publisher: Publisher",
      "+ getDetails(): string",
    ],
  ],
  ["Author", 1423, 282, 54, "p", ["- name: string", "- bio: string"]],
  ["Publisher", 1423, 323, 54, "p", ["- name: string", "- address: string"]],
  [
    "Payment",
    1150,
    380,
    72,
    "y",
    ["- amount: double", "+ pay(order: Order): boolean"],
  ],
  [
    "TextBook",
    1297,
    380,
    55,
    "g",
    ["- subject: string", "+ getDetails(): string"],
  ],
  ["Novel", 1362, 380, 55, "g", ["- genre: string", "+ getDetails(): string"]],
];

const templates = [
  {
    name: "System design",
    text: "Map services, databases and how they connect.",
    pro: false,
    view: "395 235 290 200",
    art: (
      <>
        <Lines
          d={[
            "M423 323H461",
            "M480 323H515",
            "M535 321L600 255",
            "M535 322L600 289",
            "M535 323H600",
            "M535 325L600 364",
            "M620 253H656",
            "M620 288H656",
            "M620 323H656",
            "M620 365H656",
            "M610 355V340",
            "M605 382V400",
            "M615 400V382",
          ]}
        />
        <Labels
          items={[
            ["paid / failed", 614, 349],
            ["charge", 585, 393],
            ["signed webhook", 619, 393],
          ]}
        />
        <Tiles
          items={[
            ["Client", 413, 323, "b", "screen"],
            ["API Gateway", 470, 323, "y", "net"],
            ["Checkout", 525, 323, "r", "gear"],
            ["Cart", 610, 253, "s", "cart"],
            ["Cart DB", 666, 253, "s", "db"],
            ["Inventory", 610, 288, "g", "box"],
            ["Inventory DB", 666, 288, "g", "db"],
            ["Orders", 610, 323, "y", "doc"],
            ["Orders DB", 666, 323, "y", "db"],
            ["Payment", 610, 365, "r", "card"],
            ["Payment DB", 666, 365, "r", "db"],
            ["Razorpay / Stripe", 610, 411, "b", "globe"],
          ]}
        />
      </>
    ),
  },
  {
    name: "API design",
    text: "Plan endpoints, errors and the request flow.",
    pro: true,
    view: "780 250 295 195",
    art: (
      <>
        <Lines
          d={["M927 281V296", "M927 320V335", "M927 359V374", "M927 398V413"]}
        />
        <Labels
          items={[
            ["HTTPS request", 932, 291],
            ["verify token", 932, 330],
            ["allowed", 932, 369],
            ["read and write", 932, 408],
          ]}
        />
        {api.map(([t, sub, y, c, i]) => (
          <g key={t}>
            <rect
              x={863}
              y={y}
              width={128}
              height={24}
              rx={3}
              fill={color[c]}
              fillOpacity={0.18}
              stroke={color[c]}
              strokeWidth={0.6}
            />
            <rect
              x={869}
              y={y + 5}
              width={14}
              height={14}
              rx={3}
              fill={color[c]}
              fillOpacity={0.25}
            />
            <path
              d={icon[i]}
              transform={`translate(871 ${y + 7}) scale(.42)`}
              fill="none"
              stroke={color[c]}
              strokeWidth={2}
            />
            <text x={888} y={y + 11} fontSize={5.5} fill={color[c]}>
              {t}
            </text>
            <text x={888} y={y + 19} fontSize={4.5} fill="#ece9e2">
              {sub}
            </text>
          </g>
        ))}
      </>
    ),
  },
  {
    name: "Low-level design",
    text: "Model classes and how they relate.",
    pro: true,
    view: "1140 260 345 170",
    art: (
      <>
        <Lines
          d={[
            "M1221 317H1240",
            "M1297 317H1317",
            "M1398 299H1423",
            "M1398 335H1423",
            "M1186 380V336",
            "M1325 380V342",
            "M1390 380V342",
          ]}
        />
        <Labels
          items={[
            ["contains", 1221, 314],
            ["refers to", 1298, 314],
            ["written by", 1398, 296],
            ["published by", 1396, 332],
            ["pays for", 1189, 359],
            ["is a", 1328, 362],
            ["is a", 1393, 362],
          ]}
        />
        {classes.map(([name, x, y, w, c, members]) => (
          <g key={name}>
            <rect
              x={x}
              y={y}
              width={w}
              height={14 + members.length * 7}
              rx={3}
              fill={color[c]}
              fillOpacity={0.18}
              stroke={color[c]}
              strokeWidth={0.6}
            />
            <path
              d={`M${x} ${y + 11}h${w}`}
              stroke={color[c]}
              strokeWidth={0.4}
            />
            <text
              x={x + 5}
              y={y + 8}
              fontSize={5.5}
              fontWeight={600}
              fill={color[c]}
            >
              {name}
            </text>
            {members.map((m, i) => (
              <text
                key={m}
                x={x + 4}
                y={y + 19 + i * 7}
                fontSize={3.6}
                fill="#ece9e2"
              >
                {m}
              </text>
            ))}
          </g>
        ))}
      </>
    ),
  },
  {
    name: "User flow",
    text: "Plan each step a user takes, from start to finish.",
    pro: false,
    view: "1558 237 282 195",
    art: (
      <>
        <Lines
          d={[
            "M1592 257H1646",
            "M1669 257H1723",
            "M1746 257H1800",
            "M1812 276V322",
            "M1801 334H1748",
            "M1724 334H1671",
            "M1647 334H1594",
            "M1581 355V390",
            "M1735 355V390",
            "M1749 399L1802 352",
          ]}
        />
        <Labels
          items={[
            ["limit reached", 1739, 373],
            ["more files", 1779, 384],
          ]}
        />
        <Tiles
          items={[
            ["Visit site", 1581, 257, "b", "globe"],
            ["Sign up", 1658, 257, "y", "user"],
            ["Verify email", 1735, 257, "r", "mail"],
            ["Sign in", 1812, 257, "g", "lock"],
            ["Dashboard", 1812, 334, "b", "screen"],
            ["New file", 1735, 334, "r", "doc"],
            ["Write and draw", 1658, 334, "y", "code"],
            ["Invite editor", 1581, 334, "r", "bell"],
            ["Editor joins", 1581, 402, "g", "user"],
            ["Upgrade to Pro", 1735, 402, "r", "card"],
          ]}
        />
      </>
    ),
  },
];

const arrow =
  "rounded-full border border-white/15 p-2 text-[#9b9ca6] hover:text-[#ece9e2]";

export default function Templates({ href }: { href: string }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const go = (n: number) => setI((n + templates.length) % templates.length);

  // restarts after every change, so a manual click gets a full 7 seconds
  useEffect(() => {
    if (paused || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const id = setTimeout(() => setI((i + 1) % templates.length), 7000);
    return () => clearTimeout(id);
  }, [i, paused]);

  return (
    <div
      className="overflow-hidden rounded-2xl border border-white/10 bg-[#16181d] shadow-2xl shadow-black/50"
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={() => setPaused(false)}
    >
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <marker
          id="tpl-tip"
          viewBox="0 0 8 8"
          refX="7"
          refY="4"
          markerWidth="6"
          markerHeight="6"
          orient="auto"
        >
          <path d="M0 0L8 4L0 8z" fill="#9b9ca6" />
        </marker>
      </svg>

      {/* Safari toolbar */}
      <div
        aria-hidden="true"
        className="flex items-center gap-4 border-b border-white/10 bg-[#2a2b32] px-4 py-3"
      >
        <div className="flex gap-2">
          <span className="size-3 rounded-full bg-[#ff5f57]" />
          <span className="size-3 rounded-full bg-[#febc2e]" />
          <span className="size-3 rounded-full bg-[#28c840]" />
        </div>
        <div className="mx-auto w-full max-w-md truncate rounded-lg bg-[#16181d] px-4 py-1.5 text-center text-xs text-[#9b9ca6]">
          chalk-mocha.vercel.app/dashboard
        </div>
        <span className="hidden w-12 sm:block" />
      </div>

      <div className="overflow-hidden">
        <div
          className="flex transition-transform duration-700 motion-reduce:transition-none"
          style={{ transform: `translateX(-${i * 100}%)` }}
        >
          {templates.map((t, n) => (
            <Link
              key={t.name}
              href={href}
              inert={n !== i}
              className="group block w-full shrink-0"
            >
              <div className="relative overflow-hidden">
                <svg
                  viewBox={t.view}
                  className={`h-64 w-full p-3 sm:h-96 md:h-120 ${t.pro ? "opacity-90 blur-[2px]" : ""}`}
                  aria-hidden="true"
                >
                  {t.art}
                </svg>

                {/* lock over Pro previews */}
                {t.pro && (
                  <span className="absolute inset-0 grid place-items-center bg-linear-to-t from-[#16181d] via-[#16181d]/40 to-transparent">
                    {/* soft glow behind the pill */}
                    <span className="absolute h-24 w-60 rounded-full bg-pop/20 blur-3xl transition-colors duration-300 group-hover:bg-pop/35" />

                    {/* 1px gradient border */}
                    <span className="relative rounded-full bg-linear-to-b from-white/40 via-white/10 to-pop/50 p-px shadow-xl shadow-black/40">
                      <span className="flex items-center gap-3 rounded-full bg-[#1f2026]/85 py-2 pr-5 pl-2 backdrop-blur-md">
                        <span className="grid size-9 place-items-center rounded-full bg-linear-to-br from-pop to-pop/60 text-[#16181d]">
                          <svg
                            viewBox="0 0 24 24"
                            className="size-4"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2.25}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <rect
                              x="5"
                              y="11"
                              width="14"
                              height="10"
                              rx="2.5"
                            />
                            {/* shackle opens on hover */}
                            <path
                              d="M8 11V7a4 4 0 0 1 8 0v4"
                              className="origin-[16px_11px] motion-safe:transition-transform motion-safe:duration-300 group-hover:-translate-y-0.5 group-hover:rotate-12"
                            />
                          </svg>
                        </span>
                        <span className="text-sm font-semibold text-[#ece9e2]">
                          Unlock with Pro
                        </span>
                      </span>
                    </span>
                  </span>
                )}
              </div>

              <div className="border-t border-white/10 bg-[#1f2026] p-5 md:px-8">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-xl font-semibold">{t.name}</h3>
                  {t.pro && (
                    <span className="rounded-full bg-pop px-3 py-0.5 text-xs font-semibold text-[#16181d]">
                      Pro
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-[#9b9ca6]">{t.text}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-center gap-4 border-t border-white/10 bg-[#1f2026] py-3">
        <button
          className={arrow}
          onClick={() => go(i - 1)}
          aria-label="Previous template"
        >
          <svg
            viewBox="0 0 24 24"
            className="size-4"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M15 6l-6 6 6 6" />
          </svg>
        </button>
        {templates.map((t, n) => (
          <button
            key={t.name}
            onClick={() => go(n)}
            aria-label={t.name}
            aria-current={n === i}
            className={`h-2 rounded-full transition-all ${n === i ? "w-6 bg-pop" : "w-2 bg-white/25"}`}
          />
        ))}
        <button
          className={arrow}
          onClick={() => go(i + 1)}
          aria-label="Next template"
        >
          <svg
            viewBox="0 0 24 24"
            className="size-4"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9 6l6 6-6 6" />
          </svg>
        </button>
      </div>
    </div>
  );
}
