"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import { motion, MotionConfig } from "motion/react";
import { createAuthClient } from "better-auth/react";
const authClient = createAuthClient();

const body = Instrument_Sans({ subsets: ["latin"], variable: "--font-body" });
const head = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-head",
});

const css = `
h1,h2,h3 { font-family:var(--font-head),sans-serif; }
html { scroll-behavior:smooth; }
body { background:#16181d; color:#ece9e2; }
:focus-visible { outline:2px solid #8ecdf7; outline-offset:3px; }
@media (prefers-reduced-motion:reduce){ html{scroll-behavior:auto} }
@keyframes flow{to{stroke-dashoffset:-14}}
@keyframes grow{0%{transform:scaleX(0)}30%,90%{transform:scaleX(1)}100%{transform:scaleX(0)}}
@keyframes type{0%{width:0}50%,90%{width:16ch}100%{width:0}}
@keyframes pop{0%,10%{opacity:0;transform:translateY(8px)}35%,90%{opacity:1;transform:none}100%{opacity:0}}
@keyframes float{50%{transform:translateY(-6px);filter:drop-shadow(0 6px 6px #8ecdf766)}}
.flow{stroke-dasharray:8 6;animation:flow .8s linear infinite}
.grow{transform-origin:left;animation:grow 4s ease infinite}
.type{display:inline-block;overflow:hidden;white-space:nowrap;vertical-align:bottom;width:16ch;animation:type 5s steps(16) infinite}
.pop{animation:pop 5s ease infinite both}
.float{animation:none}
@media(prefers-reduced-motion:reduce){.flow,.grow,.type,.pop,.float{animation:none}}
.board-cta{display:grid;grid-template-columns:1.1fr 1fr;text-align:left;border:1px solid #ffffff1a;border-radius:1.25rem;overflow:hidden;background:radial-gradient(#ffffff1f 1px,transparent 1px) 0 0/22px 22px,#1f2026}
.paper{color:#ece9e2;padding:clamp(1.5rem,5vw,4rem)}
.board-cta .paper h2{margin:0 0 1rem}
.paper code{display:block;margin-bottom:2rem;font-size:14px;color:#9b9ca6}
.paper code mark{background:#ff4d6d33;color:#ece9e2;padding:.25rem .5rem}
.drawn{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2.5rem 1.5rem}
.drawn span{width:min(100%,13rem);padding:.7rem;text-align:center;border:1px solid #ffffff40;border-radius:.6rem;background:#16181d;color:#ece9e2}
.drawn i{position:relative;width:1px;height:3rem;background:#ffffff40}
.drawn i::after{content:"";position:absolute;left:-3px;top:0;width:7px;height:7px;border-radius:50%;background:#ff4d6d;animation:signal 2.4s ease-in-out infinite}
.drawn i~i::after{animation-delay:1.2s}
@keyframes signal{0%{top:0;opacity:0}15%,40%{opacity:1}50%,100%{top:calc(100% - 7px);opacity:0}}
@media(max-width:760px){.board-cta{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){.drawn i::after{display:none}}
.journey{display:grid;grid-template-columns:1fr 1.2fr;gap:2rem}
.journey button{display:block;width:100%;text-align:left;font:inherit;color:#9b9ca6;background:none;border:0;border-left:2px solid #ffffff1a;padding:1.25rem 1.5rem;cursor:pointer}
.journey button b{display:block;font-size:1.25rem;color:#ece9e2}
.journey button[aria-current=step]{border-color:#ff4d6d;background:#1f2026}
.stage4{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:30rem;padding:1.5rem;border:1px solid #ffffff1a;border-radius:1.25rem;background:radial-gradient(#ffffff1f 1px,transparent 1px) 0 0/22px 22px,#1f2026}
.stage4>*{transition:opacity .5s,transform .5s}
.stage4 code{padding:.6rem .9rem;border-radius:.5rem;background:#16181d;color:#8ecdf7;font-size:13px;margin-bottom:1.5rem}
.stage4 span{width:min(100%,13rem);padding:.55rem;text-align:center;border:1px solid #ffffff40;border-radius:.6rem;background:#16181d}
.stage4 i{width:1px;height:1.5rem;background:#9b9ca6}
.stage4 h4{font-size:1.4rem;margin-bottom:1rem}
.stage4 .n,.stage4 .x,.stage4 h4{opacity:0;transform:translateY(10px)}
[data-s="1"] code{transform:translateY(7rem) scale(1.1)}
[data-s="2"] .n,[data-s="3"] .n,[data-s="3"] .x,[data-s="4"] .n,[data-s="4"] .x,[data-s="4"] h4{opacity:1;transform:none}
[data-s="3"] .sel{outline:2px solid #8ecdf7;outline-offset:4px}
[data-s="4"] code{opacity:0}
@media(max-width:760px){.journey{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){.stage4>*{transition:none}}
 .page-root { font-family:var(--font-body),sans-serif; }
.hero-top{position:relative}
.crew{display:none;position:absolute;inset:0;pointer-events:none;text-align:left}
.crew .m{position:absolute;width:220px;height:100px}
.crew .c1{--k:#ffffff;left:0;top:0;display:flex;align-items:flex-start;padding-top:30px}
.crew .c2{--k:#ffffff;right:0;top:0}
.crew .c3{--k:#ffffff;left:0;bottom:1rem}
.crew .c4{--k:#ffffff;right:0;bottom:1rem;display:flex;align-items:flex-start;padding-top:30px}
.crew .typed{display:inline-block;overflow:hidden;white-space:nowrap;width:16ch;font:14px/1.6 ui-monospace,monospace;color:var(--k);animation:typing16 7s linear infinite}
.crew .c4 .typed{width:15ch;animation-name:typing15;animation-delay:1.5s}
.crew .ink{overflow:visible}
.crew .ink path{fill:none;stroke:var(--k);stroke-width:2;stroke-linecap:round;stroke-dasharray:1 1;animation:ink 7s linear infinite both}
.crew .ink text{fill:var(--k);font-size:14px;text-anchor:middle}
.crew .cur{display:flex;white-space:nowrap}
.crew .cur svg{width:16px;flex:none}
.crew .cur path{fill:var(--k);stroke:none;animation:none;stroke-dasharray:none}
.crew .cur b{margin-top:12px;padding:0 .5rem;border-radius:99px;background:var(--k);color:#16181d;font-size:12px}
.crew .ink+.cur{position:absolute;left:0;top:0;offset-rotate:0deg;offset-anchor:0 0;offset-distance:100%;animation:follow 7s linear infinite both}
.crew .c2 .cur{offset-path:path("M20 25H170V75H20V27")}
.crew .c3 .cur{offset-path:path("M110 20C185 18 210 45 180 68C145 92 40 88 22 62C5 35 60 16 130 24");animation-delay:2s}
.crew .c3 .ink path{animation-delay:2s}
@keyframes ink{0%{stroke-dashoffset:1;opacity:1}55%,90%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}}
@keyframes follow{0%{offset-distance:0%}55%,100%{offset-distance:100%}}
@keyframes typing16{0%{width:0}55%,92%{width:16ch}100%{width:0}}
@keyframes typing15{0%{width:0}55%,92%{width:15ch}100%{width:0}}
@media(min-width:1150px){.crew{display:block}.hero-top{padding-top:7rem}}
@media(prefers-reduced-motion:reduce){.crew *{animation:none!important}}
`;

const START =
  "Customer -> Web app -> Orders API -> Payments\nOrders API -> Inventory\nPayments -> Email receipt";

function layout(text: string) {
  const depth: Record<string, number> = {};
  const edges: [string, string][] = [];
  text.split("\n").forEach((line) => {
    const names = line
      .split("->")
      .map((s) => s.trim())
      .filter(Boolean);
    names.forEach((n, i) => {
      depth[n] ??= 0;
      if (i) edges.push([names[i - 1], n]);
    });
  });
  const names = Object.keys(depth);
  // longest path, bounded so loops can't run forever
  for (let i = 1; i < names.length; i++)
    edges.forEach(([a, b]) => {
      depth[b] = Math.max(depth[b], Math.min(depth[a] + 1, names.length - 1));
    });
  const rows: number[] = [];
  const nodes = names.map((name) => {
    const d = depth[name],
      r = (rows[d] = (rows[d] ?? -1) + 1);
    return { name, x: 20 + r * 180, y: 20 + d * 84 };
  });
  return {
    nodes,
    edges,
    w: Math.max(2, ...rows.map((r) => (r ?? 0) + 1)) * 180 + 20,
    h: Math.max(1, rows.length) * 84,
  };
}

const tools = [
  "M6 4l12 7-5 1.5-2.5 5z",
  "M5 5h14v14H5z",
  "M12 4a8 8 0 100 16 8 8 0 000-16z",
  "M6 18L18 6M9 6h9v9",
  "M5 19L19 5",
  "M4 20l1-4L16 5l3 3L8 19z",
  "M4 7h10M9 7v11M14 12h6M17 12v6",
  "M8 4v8M4 8h8M15 12a4 4 0 100 8 4 4 0 000-8zM18 19l3 3",
];

function LiveBoard() {
  const [text, setText] = useState(START);
  const [view, setView] = useState("Both");
  const [drawn, setDrawn] = useState(true);
  const [zoom, setZoom] = useState(0.75);
  const [tool, setTool] = useState(0);
  const { nodes, edges, w, h } = layout(text);
  const at = (n: string) => nodes.find((x) => x.name === n)!;
  const box = "rounded-xl border border-white/10 bg-[#1f2026]";
  return (
    <MotionConfig reducedMotion="user">
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#16181d] text-left text-sm">
        <div className="flex items-center justify-between border-b border-white/10 p-2">
          <b className="px-2">Chalk</b>
          <div className={`flex p-1 ${box}`}>
            {["Doc", "Both", "Diagram"].map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                aria-pressed={view === v}
                className={`rounded-lg px-4 py-1 ${view === v ? "bg-[#ece9e2] text-[#16181d]" : "text-[#9b9ca6]"}`}
              >
                {v}
              </button>
            ))}
          </div>
          <span className="w-12" />
        </div>
        <div className={`grid ${view === "Both" ? "md:grid-cols-2" : ""}`}>
          {view !== "Diagram" && (
            <div className="flex h-130 flex-col border-r-4 border-white/10 p-5">
              <h3 className="text-2xl font-bold">Checkout service</h3>
              <h3 className="mt-4 text-2xl font-bold">Checkout flow</h3>
              <p className="my-3">
                Write one chain per line, select it, then press the sparkle
                button.
              </p>
              <textarea
                aria-label="Flow chains"
                value={text}
                onChange={(e) => setText(e.target.value)}
                spellCheck={false}
                className="flex-1 resize-none bg-transparent leading-10"
              />
              <div
                className={`flex w-fit items-center gap-4 px-4 py-2 text-[#9b9ca6] ${box}`}
              >
                <span>+</span>
                <b>T</b>
                <span>≔</span>
                <span>{"<>"}</span>
                <button
                  onClick={() => setDrawn(true)}
                  aria-label="Draw diagram"
                  className="text-[#ff4d6d]"
                >
                  ✦
                </button>
              </div>
            </div>
          )}
          {view !== "Doc" && (
            <div className="flex h-130 min-w-0 flex-col">
              <div className="relative flex-1 overflow-hidden bg-[radial-gradient(#ffffff1f_1px,transparent_1px)] bg-size-[24px_24px]">
                <div className="absolute inset-0 overflow-auto py-4 pl-16 pr-3">
                  {!drawn ? (
                    <p className="flex h-full items-center justify-center text-center text-[#9b9ca6]">
                      Describe a system below, or pick a tool to start drawing.
                    </p>
                  ) : (
                    <svg
                      viewBox={`0 0 ${w} ${h}`}
                      className="mx-auto"
                      style={{ width: `${zoom * 100}%`, maxWidth: w * zoom }}
                      role="img"
                      aria-label="Diagram of the flow"
                    >
                      <defs>
                        <marker
                          id="tip"
                          viewBox="0 0 8 8"
                          refX="7"
                          refY="4"
                          markerWidth="7"
                          markerHeight="7"
                          orient="auto"
                        >
                          <path d="M0 0L8 4L0 8z" fill="#9b9ca6" />
                        </marker>
                      </defs>
                      {edges.map(([a, b], i) => {
                        const p = at(a),
                          q = at(b);
                        return (
                          <motion.path
                            key={a + b + i}
                            d={`M${p.x + 75} ${p.y + 40}C${p.x + 75} ${p.y + 72},${q.x + 75} ${q.y - 32},${q.x + 75} ${q.y}`}
                            fill="none"
                            stroke="#9b9ca6"
                            strokeWidth={1.5}
                            markerEnd="url(#tip)"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ delay: i * 0.12 }}
                          />
                        );
                      })}
                      {nodes.map((n, i) => (
                        <motion.g
                          key={n.name}
                          initial={{ opacity: 0, x: n.x, y: n.y }}
                          animate={{ opacity: 1, x: n.x, y: n.y }}
                          transition={{ delay: i * 0.08 }}
                        >
                          <rect
                            width={150}
                            height={40}
                            rx={10}
                            fill="#1f2026"
                            stroke="#ece9e255"
                          />
                          <text
                            x={75}
                            y={25}
                            textAnchor="middle"
                            fill="#ece9e2"
                            fontSize={13}
                          >
                            {n.name.slice(0, 20)}
                          </text>
                        </motion.g>
                      ))}
                    </svg>
                  )}
                </div>
                <div
                  className={`absolute left-3 top-3 flex flex-col p-1 ${box}`}
                >
                  {tools.map((d, i) => (
                    <button
                      key={d}
                      onClick={() => setTool(i)}
                      aria-label={`Tool ${i + 1}`}
                      className={`rounded-lg p-2 ${tool === i ? "bg-white/10 text-[#ece9e2]" : "text-[#9b9ca6]"}`}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="size-5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.5}
                      >
                        <path d={d} />
                      </svg>
                    </button>
                  ))}
                </div>
                <div
                  className={`absolute bottom-3 right-3 flex gap-4 px-4 py-2 ${box}`}
                >
                  <button
                    aria-label="Zoom out"
                    onClick={() => setZoom(Math.max(0.5, zoom - 0.25))}
                  >
                    −
                  </button>
                  <span className="text-[#9b9ca6]">{zoom * 100}%</span>
                  <button
                    aria-label="Zoom in"
                    onClick={() => setZoom(Math.min(2, zoom + 0.25))}
                  >
                    +
                  </button>
                  <button onClick={() => setZoom(0.75)}>Reset</button>
                </div>
              </div>
              <div className="border-t border-white/10 p-3">
                <div className="flex gap-2">
                  <input
                    aria-label="Describe a system"
                    placeholder="e.g. OAuth login flow with a mobile app and an auth server"
                    className={`min-w-0 flex-1 px-3 ${box}`}
                  />
                  <button
                    onClick={() => setDrawn(true)}
                    className="rounded-xl bg-[#ff4d6d] px-4 py-2.5 font-semibold text-[#16181d]"
                  >
                    Generate diagram
                  </button>
                </div>
                <div className="mt-2 flex gap-4 text-xs text-[#9b9ca6] underline">
                  <button onClick={() => setDrawn(true)}>
                    Draw from my doc
                  </button>
                  <button onClick={() => setDrawn(false)}>Clear canvas</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </MotionConfig>
  );
}

function Views() {
  const [view, setView] = useState("Both");
  return (
    <div>
      <div className="inline-flex rounded-full bg-[#16181d] p-1 text-sm">
        {["Doc", "Both", "Diagram"].map((v) => (
          <button
            key={v}
            onClick={() => setView(v)}
            aria-pressed={view === v}
            className={`rounded-full px-5 py-1.5 ${view === v ? "bg-[#ece9e2] text-[#16181d]" : "text-[#9b9ca6]"}`}
          >
            {v}
          </button>
        ))}
      </div>
      <div className="mt-4 flex h-28 gap-4 rounded-2xl bg-[#16181d] p-5">
        {view !== "Diagram" && (
          <motion.div layout className="flex-1 space-y-3">
            {[90, 70, 80].map((w) => (
              <div
                key={w}
                className="grow h-2.5 rounded bg-white/15"
                style={{ width: `${w}%`, animationDelay: `${(90 - w) / 40}s` }}
              />
            ))}
          </motion.div>
        )}
        {view !== "Doc" && (
          <motion.div
            layout
            className="flex flex-1 items-center justify-center text-xs"
          >
            <span className="rounded-lg border border-white/25 px-3 py-2">
              API
            </span>
            <span className="grow h-0.5 w-10 bg-[#ff4d6d]" />
            <span className="rounded-lg border border-white/25 px-3 py-2">
              DB
            </span>
          </motion.div>
        )}
      </div>
    </div>
  );
}

function Draft() {
  return (
    <div>
      <div className="rounded-xl bg-[#16181d] p-4 font-mono text-sm">
        <span className="type">OAuth login flow</span>
        <motion.span
          className="text-[#ff4d6d]"
          animate={{ opacity: [1, 0, 1] }}
          transition={{ repeat: Infinity, duration: 1 }}
        >
          |
        </motion.span>
      </div>
      <div className="mt-4 flex flex-wrap gap-2 text-xs">
        {["App", "Auth server", "Token"].map((t, i) => (
          <span
            key={t}
            style={{ animationDelay: `${i * 0.4}s` }}
            className="pop rounded-lg border border-[#ff4d6d] px-3 py-1.5 text-[#ff4d6d]"
          >
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

function Canvas() {
  const [p, setP] = useState({ x: 180, y: 15 });
  return (
    <svg viewBox="0 0 280 120" className="w-full">
      <path
        className="flow"
        d={`M90 75L${p.x} ${p.y + 15}`}
        stroke="#ff4d6d"
        strokeWidth={2}
      />
      <rect
        x={10}
        y={60}
        width={80}
        height={30}
        rx={8}
        fill="#16181d"
        stroke="#ece9e255"
      />
      <text x={50} y={79} textAnchor="middle" fill="#ece9e2" fontSize={12}>
        API
      </text>
      <g
        transform={`translate(${p.x} ${p.y})`}
        className="cursor-grab touch-none"
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={(e) => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
          const r = e.currentTarget.ownerSVGElement!.getBoundingClientRect(),
            k = 280 / r.width;
          setP({
            x: Math.max(100, Math.min(190, (e.clientX - r.left) * k - 45)),
            y: Math.max(0, Math.min(90, (e.clientY - r.top) * k - 15)),
          });
        }}
      >
        <rect width={90} height={30} rx={8} fill="#16181d" stroke="#ff4d6d" />
        <text x={45} y={19} textAnchor="middle" fill="#ece9e2" fontSize={12}>
          Database
        </text>
      </g>
    </svg>
  );
}

const icons = [
  "M4 4h16v6H4zM4 14h16v6H4z",
  "M7 18a4 4 0 010-8 6 6 0 0111 2 3 3 0 010 6z",
  "M6 11h12v9H6zM8 11V8a4 4 0 018 0v3",
  "M3 6h18v12H3zM3 7l9 7 9-7",
  "M3 5h18v14H3zM3 10h18",
  "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1-8 15-8 16 0",
];
const visuals = [
  <Views key="v" />,
  <svg key="g" viewBox="0 0 270 120" className="w-full">
    <path
      className="flow"
      d="M100 60C135 60 135 25 170 25M100 60C135 60 135 95 170 95"
      fill="none"
      stroke="#ff4d6d"
      strokeWidth="2"
    />
    <rect
      x="10"
      y="45"
      width="90"
      height="30"
      rx="8"
      fill="#16181d"
      stroke="#ece9e255"
    />
    <text x="55.0" y="64" textAnchor="middle" fill="#ece9e2" fontSize="12">
      Orders API
    </text>
    <rect
      x="170"
      y="10"
      width="90"
      height="30"
      rx="8"
      fill="#16181d"
      stroke="#ece9e255"
    />
    <text x="215.0" y="29" textAnchor="middle" fill="#ece9e2" fontSize="12">
      Payments
    </text>
    <rect
      x="170"
      y="80"
      width="90"
      height="30"
      rx="8"
      fill="#16181d"
      stroke="#ece9e255"
    />
    <text x="215.0" y="99" textAnchor="middle" fill="#ece9e2" fontSize="12">
      Inventory
    </text>
  </svg>,
  <Draft key="d" />,
  <Canvas key="c" />,
  <div key="i" className="grid grid-cols-3 gap-3">
    {icons.map((d, i) => (
      <motion.div
        key={d}
        whileHover={{ y: -4 }}
        className="flex aspect-square items-center justify-center rounded-2xl bg-[#16181d] text-[#ff4d6d]"
      >
        <svg
          viewBox="0 0 24 24"
          className="float size-7"
          style={{ animationDelay: `${i * 0.2}s` }}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path d={d} />
        </svg>
      </motion.div>
    ))}
  </div>,
];

const steps = [
  ["Prompt", "Describe a system in plain words, or write one chain per line."],
  [
    "AI draft",
    "Chalk turns it into boxes and arrows. Repeated names stay one box.",
  ],
  [
    "Your edits",
    "Drag, rename, add icons, redraw arrows. Undo and redo cover every change.",
  ],
  [
    "Shared doc",
    "The diagram lives inside the doc that explains it, so they never drift apart.",
  ],
];

function Journey() {
  const [s, setS] = useState(1);
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (!auto || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setS((v) => (v % 4) + 1), 4000);
    return () => clearInterval(id);
  }, [auto]);
  return (
    <div className="journey">
      <div>
        {steps.map(([t, d], i) => (
          <button
            key={t}
            aria-current={s === i + 1 ? "step" : undefined}
            onClick={() => {
              setS(i + 1);
              setAuto(false);
            }}
          >
            <b>
              {i + 1}. {t}
            </b>
            {d}
          </button>
        ))}
      </div>
      <div className="stage4" data-s={s} aria-hidden="true">
        <h4>Checkout service</h4>
        <code>Customer -&gt; Web app -&gt; Orders API</code>
        <span className="n">Customer</span>
        <i className="n"></i>
        <span className="n">Web app</span>
        <i className="n"></i>
        <span className="n sel">Orders API</span>
        <i className="x"></i>
        <span className="x">Payments</span>
      </div>
    </div>
  );
}

const features = [
  [
    "Docs that hold diagrams",
    "Write and draw in one workspace. Switch between Doc, Both and Diagram views.",
    "md:col-span-2",
  ],
  [
    "Chains become graphs",
    "Repeat a name and it stays one box with more arrows.",
    "",
  ],
  [
    "A first draft in seconds",
    "Describe a flow in plain words, or point the AI at your doc.",
    "",
  ],
  [
    "A canvas you can move",
    "Drag any box and arrows follow. Zoom, fit, undo and redo.",
    "",
  ],
  [
    "Icons for real systems",
    "Servers, clouds, locks, mail, cards and more, ready to drop in.",
    "",
  ],
];
const prompts = [
  "OAuth login flow with a mobile app and an auth server",
  "Checkout service with payments, inventory and email receipts",
  "URL shortener with a cache and a database",
  "Notification system with a queue and workers",
];
const faqs = [
  [
    "Do I need AI to make a diagram?",
    "No. Write chains like A -> B, or draw by hand.",
  ],
  [
    "Can I change what the AI draws?",
    "Yes. Drag, rename and redraw anything, with undo and redo.",
  ],
  [
    "What can I draw by hand?",
    "Rectangles, ellipses, arrows, lines, pen strokes, text and icons.",
  ],
];
const plans = [
  {
    name: "Free",
    price: "₹0",
    note: "For trying Chalk out",
    items: ["Upto 3 docs", "Diagram in every doc", "Unlimited chain sytax"],
    cta: "Start a doc",
    href: "/login",
  },
  {
    name: "Pro",
    price: "₹499",
    note: "per month",
    items: [
      "Unlimited docs",
      "AI diagrams drafts",
      "Priority for new features",
    ],
    cta: "Join the waitlist",
    href: "#",
  },
];
const wrap = "mx-auto max-w-6xl px-6";
const h2 = "mb-16 text-3xl font-semibold tracking-tight md:text-5xl";
const primary =
  "inline-block rounded-full bg-[#ff4d6d] px-6 py-3 font-semibold text-[#16181d] transition hover:brightness-110";

export default function Page() {
  const { data: session, isPending } = authClient.useSession();
  return (
    <div className={`${body.variable} ${head.variable} antialiased page-root`}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <header className="sticky top-3 z-10 px-3">
        <nav className="mx-auto flex max-w-6xl items-center justify-between rounded-full border border-white/10 bg-[#16181d]/80 py-2 pl-6 pr-2 backdrop-blur">
          <a href="#" className="flex items-center gap-2 text-lg font-bold">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 512 512"
              fill="#FF4D6D"
              className="size-5 shrink-0"
              aria-hidden="true"
            >
              <path d="M358.315,177.296L144.327,391.284c-11.609,11.609-11.609,30.497,0,42.106c10.407,10.407,26.662,11.477,38.281,3.224 l217.513-217.513L358.315,177.296z" />
              <path d="M120.715,457.001c-12.985-12.985-19.115-30.264-18.408-47.309c-17.045,0.708-34.324-5.423-47.31-18.409 c-7.435-7.435-12.61-16.283-15.556-25.685l-12.837,47.647l72.147,72.147l47.647-12.837 C136.999,469.611,128.151,464.437,120.715,457.001z" />
              <polygon points="16.583,450.447 0,512 61.552,495.417" />
              <rect
                x="361.415"
                y="30.605"
                transform="matrix(0.7071 -0.7071 0.7071 0.7071 29.1061 311.9788)"
                width="59.458"
                height="180.5"
              />
              <path d="M292.898,111.879L75.385,329.392c-8.253,11.619-7.184,27.873,3.224,38.281c11.609,11.609,30.497,11.609,42.106,0 l213.988-213.988L292.898,111.879z" />
              <path d="M500.698,63.952l-52.65-52.65c-15.07-15.07-39.502-15.07-54.573,0l-11.313,11.313l107.223,107.223l11.313-11.313 C515.768,103.455,515.768,79.023,500.698,63.952z" />
            </svg>
            Chalk
          </a>
          <div className="hidden gap-7 text-sm text-[#9b9ca6] md:flex">
            {[
              ["How it works", "how"],
              ["Features", "features"],
              ["Examples", "examples"],
              ["Pricing", "pricing"],
              ["FAQ", "faq"],
            ].map(([l, id]) => (
              <a key={id} href={`#${id}`} className="hover:text-[#ece9e2]">
                {l}
              </a>
            ))}
          </div>
          <Link
            href={session ? "/dashboard" : "/login"}
            className={`rounded-full bg-[#ff4d6d] px-4 py-2 text-sm font-semibold text-[#16181d] ${isPending ? "invisible" : ""}`}
          >
            {session ? "Open Dashboard" : "Log in"}
          </Link>
        </nav>
      </header>
      <main className="[&>section+section]:border-t [&>section+section]:border-white/10 [&>section]:scroll-mt-24 [&>section]:py-24 md:[&>section]:py-36">
        <section className={`${wrap} pt-24! md:pt-8!`}>
          <div className="hero-top">
            <div className="crew" aria-hidden="true">
              <div className="m c1">
                <span className="typed">Add a queue here</span>
                <span className="cur">
                  <svg viewBox="0 0 16 16" width="16" height="16">
                    <path d="M1 1l5.5 14 2-6.5L15 6.5z" />
                  </svg>
                </span>
              </div>
              <div className="m c2">
                <svg
                  className="ink"
                  viewBox="0 0 220 100"
                  width="220"
                  height="100"
                >
                  <path pathLength={1} d="M20 25H170V75H20V27" />
                  <text x="98" y="55">
                    Cache
                  </text>
                </svg>
                <span className="cur">
                  <svg viewBox="0 0 16 16" width="16" height="16">
                    <path d="M1 1l5.5 14 2-6.5L15 6.5z" />
                  </svg>
                </span>
              </div>
              <div className="m c3">
                <svg
                  className="ink"
                  viewBox="0 0 220 100"
                  width="220"
                  height="100"
                >
                  <path
                    pathLength={1}
                    d="M110 20C185 18 210 45 180 68C145 92 40 88 22 62C5 35 60 16 130 24"
                  />
                  <text x="98" y="55">
                    Idea
                  </text>
                </svg>
                <span className="cur">
                  <svg viewBox="0 0 16 16" width="16" height="16">
                    <path d="M1 1l5.5 14 2-6.5L15 6.5z" />
                  </svg>
                </span>
              </div>
              <div className="m c4">
                <span className="typed">API -&gt; Database</span>
                <span className="cur">
                  <svg viewBox="0 0 16 16" width="16" height="16">
                    <path d="M1 1l5.5 14 2-6.5L15 6.5z" />
                  </svg>
                </span>
              </div>
            </div>
            <h1 className="text-center text-5xl font-bold leading-[1.02] tracking-tighter md:text-8xl">
              Explain it in <span className="text-[#ff4d6d]">words.</span>
              <br />
              Draw it in <span className="text-[#ff4d6d]">seconds.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-center text-lg text-[#9b9ca6]">
              A docs and diagramming workspace where AI sketches the first draft
              of your architecture, and you take it from there.
            </p>
            <div className="my-10 mb-35 flex justify-center gap-3">
              <Link
                href={session ? "/dashboard" : "/login"}
                className={primary}
              >
                Start a doc
              </Link>
              <a
                href="#how"
                className="rounded-full border border-white/15 px-6 py-3"
              >
                See how it works
              </a>
            </div>
          </div>
          <LiveBoard />
        </section>
        <section id="how" className={wrap}>
          <h2 className={h2}>From a sentence to a shared diagram</h2>
          <Journey />
        </section>
        <section id="features" className={wrap}>
          <h2 className={h2}>Built for writing about systems</h2>
          <div className="bento grid gap-6 md:grid-cols-3">
            {features.map(([t, d, span], i) => (
              <article
                key={t}
                className={`flex flex-col rounded-3xl border border-white/10 bg-[#1f2026] p-8 md:p-10 ${span}`}
              >
                <h3 className="mb-3 text-xl font-semibold">{t}</h3>
                <p className="max-w-md text-[#9b9ca6]">{d}</p>
                <div className="mt-auto pt-8">{visuals[i]}</div>
              </article>
            ))}
          </div>
          <p className="mt-6 text-[#9b9ca6]">
            Tools: select, rectangle, ellipse, arrow, line, pen, text and icons.
          </p>
        </section>
        <section id="examples" className={wrap}>
          <h2 className={h2}>Start from a prompt</h2>
          <ul className="border-t border-white/10">
            {prompts.map((p) => (
              <li key={p} className="border-b border-white/10">
                <Link
                  href={`/workspace?prompt=${encodeURIComponent(p)}`}
                  className="block py-8 text-lg transition-all hover:pl-4 hover:text-[#ff4d6d] md:text-2xl"
                >
                  {p}
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section id="pricing" className={wrap}>
          <h2 className={h2}>Free to start</h2>
          <div className="grid gap-8 md:grid-cols-2">
            {plans.map((p) => (
              <div
                key={p.name}
                className={`rounded-3xl border p-8 ${p.name === "Pro" ? "border-[#ff4d6d] bg-[#1f2026]" : "border-white/10"}`}
              >
                <h3 className="text-xl">{p.name}</h3>
                <p className="mt-3 text-5xl font-bold">{p.price}</p>
                <p className="text-sm text-[#9b9ca6]">{p.note}</p>
                <ul className="my-8 space-y-2 text-[#9b9ca6]">
                  {p.items.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
                <Link
                  href={p.href}
                  className={
                    p.name === "Pro"
                      ? primary
                      : "inline-block rounded-full border border-white/15 px-6 py-3"
                  }
                >
                  {p.cta}
                </Link>
              </div>
            ))}
          </div>
        </section>
        <section id="faq" className="mx-auto max-w-6xl px-6">
          <h2 className={h2}>Questions</h2>
          {faqs.map(([q, a]) => (
            <details key={q} className="group border-b border-white/10 py-5">
              <summary className="flex cursor-pointer list-none justify-between text-lg">
                {q}
                <span className="transition group-open:rotate-45">+</span>
              </summary>
              <p className="pt-3 text-[#9b9ca6]">{a}</p>
            </details>
          ))}
        </section>
        <section className={`${wrap} text-center`}>
          <div className="board-cta">
            <div className="paper">
              <h2 className={h2}>
                Your next{" "}
                <span className="whitespace-nowrap text-[#ff4d6d]">
                  design doc
                </span>
                , drawn as you <span className="text-[#ff4d6d]">write it</span>.
              </h2>
              <code>
                <mark>Idea -&gt; Design doc -&gt; Your team</mark>
              </code>
              <Link href="/login" className={primary}>
                Start a doc
              </Link>
            </div>
            <div className="drawn" aria-hidden="true">
              <span>Idea</span>
              <i></i>
              <span>Design doc</span>
              <i></i>
              <span>Your team</span>
            </div>
          </div>
        </section>
      </main>
      <footer className="overflow-hidden border-t border-white/10">
        <div
          className={`${wrap} flex justify-between py-8 text-sm text-[#9b9ca6]`}
        >
          <span className="flex">
            <svg
              xmlns="http://w3.org"
              viewBox="0 0 512 512"
              fill="#FFFFFF"
              className="size-5 shrink-0 mr-2"
              aria-hidden="true"
            >
              <path d="M358.315,177.296L144.327,391.284c-11.609,11.609-11.609,30.497,0,42.106c10.407,10.407,26.662,11.477,38.281,3.224 l217.513-217.513L358.315,177.296z" />
              <path d="M120.715,457.001c-12.985-12.985-19.115-30.264-18.408-47.309c-17.045,0.708-34.324-5.423-47.31-18.409 c-7.435-7.435-12.61-16.283-15.556-25.685l-12.837,47.647l72.147,72.147l47.647-12.837 C136.999,469.611,128.151,464.437,120.715,457.001z" />
              <polygon points="16.583,450.447 0,512 61.552,495.417" />
              <rect
                x="361.415"
                y="30.605"
                transform="matrix(0.7071 -0.7071 0.7071 0.7071 29.1061 311.9788)"
                width="59.458"
                height="180.5"
              />
              <path d="M292.898,111.879L75.385,329.392c-8.253,11.619-7.184,27.873,3.224,38.281c11.609,11.609,30.497,11.609,42.106,0 l213.988-213.988L292.898,111.879z" />
              <path d="M500.698,63.952l-52.65-52.65c-15.07-15.07-39.502-15.07-54.573,0l-11.313,11.313l107.223,107.223l11.313-11.313 C515.768,103.455,515.768,79.023,500.698,63.952z" />
            </svg>{" "}
            Chalk
          </span>
          <span>Crafted by Anupam Kumar Krishnan</span>
        </div>
        <div
          aria-hidden="true"
          className="mb-[-0.155em] select-none whitespace-nowrap bg-linear-to-b from-[#30333d] from-15% to-[#181a20] to-90% bg-clip-text text-center font-(family-name:--font-head) text-[23vw] font-extrabold leading-none tracking-tight text-transparent"
        >
          CHALK
        </div>
      </footer>
    </div>
  );
}
