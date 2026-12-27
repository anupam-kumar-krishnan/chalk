"use client";
import { PointerEvent, ReactNode, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { createClient } from "@liveblocks/client";
import { createRoomContext } from "@liveblocks/react";

type Point = { x: number; y: number };
const key = process.env.NEXT_PUBLIC_LIVEBLOCKS_PUBLIC_KEY;
const live = key
  ? createRoomContext<{ cursor: Point | null }>(
      createClient({ publicApiKey: key }),
    )
  : null;

const dots =
  "bg-[radial-gradient(#ffffff14_1px,transparent_1px)] bg-size-[20px_20px]";
const float =
  "rounded-xl border border-white/10 bg-[#22242b] shadow-2xl shadow-black/40";

function Card({
  title,
  text,
  wide = false,
  panel = "",
  children,
}: {
  title: string;
  text: string;
  wide?: boolean;
  panel?: string;
  children: ReactNode;
}) {
  return (
    <article
      className={`flex min-w-0 flex-col rounded-2xl border border-white/5 bg-[#1c1e24] p-3 ${wide ? "md:col-span-2" : ""}`}
    >
      <h3 className="px-1 pt-1 font-bold">{title}</h3>
      <p className="mt-1 max-w-md px-1 text-sm text-[#9b9ca6]">{text}</p>
      <div className="flex-1 pt-4">
        <div
          className={`relative flex h-full min-h-60 flex-col justify-center overflow-hidden rounded-xl bg-[#16181d] p-4 ${panel}`}
        >
          {children}
        </div>
      </div>
    </article>
  );
}

function Box({
  x,
  y,
  label,
  accent = false,
}: Point & { label: string; accent?: boolean }) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={110}
        height={36}
        rx={9}
        fill="#22242b"
        stroke={accent ? "#ff4d6d" : "#8b8d98"}
      />
      <text
        x={x + 55}
        y={y + 22}
        textAnchor="middle"
        fontSize={12}
        fontWeight={500}
        fill="#ece9e2"
      >
        {label}
      </text>
    </g>
  );
}

function Edge({ d }: { d: string }) {
  const calm = useReducedMotion();
  return (
    <motion.path
      d={d}
      fill="none"
      stroke="#8b8d98"
      strokeWidth={1.5}
      strokeDasharray="6 5"
      animate={calm ? undefined : { strokeDashoffset: [0, -11] }}
      transition={{ duration: 0.9, ease: "linear", repeat: Infinity }}
    />
  );
}

function Chains() {
  return (
    <>
      <div className={`${float} px-3 py-2 text-sm`}>
        Orders -&gt; Payments, Inventory
      </div>
      <svg viewBox="0 0 260 150" className="mt-3 w-full">
        <Edge d="M115 75C140 75 120 30 145 30M115 75C140 75 120 120 145 120" />
        <Box x={5} y={57} label="Orders" accent />
        <Box x={145} y={12} label="Payments" />
        <Box x={145} y={102} label="Inventory" />
      </svg>
    </>
  );
}

function Views() {
  const [view, setView] = useState("Both");
  return (
    <div className={`${float} mx-auto w-full max-w-lg`}>
      <div className="flex items-center justify-between gap-2 border-b border-white/10 px-3 py-2">
        <span className="truncate text-sm font-bold">URL shortener</span>
        <div className="flex gap-1 rounded-full bg-white/5 p-1 text-xs">
          {["Doc", "Both", "Diagram"].map((v) => (
            <button
              key={v}
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={`rounded-full px-3 py-1 ${view === v ? "bg-[#ece9e2] text-[#16181d]" : "text-[#9b9ca6]"}`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>
      <div className="flex h-48">
        {view !== "Diagram" && (
          <div className="min-w-0 flex-1 space-y-2 p-3 text-xs leading-relaxed text-[#9b9ca6]">
            <b className="block text-[#ece9e2]">How a link resolves</b>
            <p>
              The client asks the URL service for a short code.{" "}
              <mark className="rounded bg-[#ff4d6d]/25 px-1 text-[#ece9e2]">
                It checks the cache first
              </mark>
              , then falls back to the database.
            </p>
          </div>
        )}
        {view !== "Doc" && (
          <svg
            viewBox="0 0 280 200"
            className={`h-full min-w-0 flex-1 ${dots}`}
          >
            <Edge d="M140 52V82M120 118L70 150M160 118L210 150" />
            <Box x={85} y={16} label="Client" />
            <Box x={85} y={82} label="URL service" accent />
            <Box x={15} y={150} label="Cache" />
            <Box x={155} y={150} label="Database" />
          </svg>
        )}
      </div>
    </div>
  );
}

function Draft() {
  return (
    <div className={`${float} p-3`}>
      <div className="flex items-center justify-between gap-2 text-sm">
        <span>OAuth login flow</span>
        <span className="rounded-md bg-[#ff4d6d] px-2 py-0.5 text-xs font-bold text-[#16181d]">
          Draft
        </span>
      </div>
      <svg viewBox="0 0 260 160" className="mt-3 w-full">
        <Edge d="M130 40V62M130 98V120" />
        <Box x={75} y={4} label="App" />
        <Box x={75} y={62} label="Auth server" accent />
        <Box x={75} y={120} label="Token" />
      </svg>
    </div>
  );
}

function Movable() {
  const [p, setP] = useState({ x: 250, y: 50 });
  return (
    <>
      <svg viewBox="0 0 400 180" className="w-full">
        <Edge
          d={`M86 130C86 ${p.y + 18} ${p.x - 60} ${p.y + 18} ${p.x} ${p.y + 18}`}
        />
        <Box x={31} y={130} label="API" />
        <g
          transform={`translate(${p.x} ${p.y})`}
          className="cursor-grab touch-none active:cursor-grabbing"
          onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
          onPointerMove={(e) => {
            if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
            const at = new DOMPoint(e.clientX, e.clientY).matrixTransform(
              e.currentTarget.ownerSVGElement!.getScreenCTM()!.inverse(),
            );
            setP({
              x: Math.max(0, Math.min(290, at.x - 55)),
              y: Math.max(0, Math.min(144, at.y - 18)),
            });
          }}
        >
          <Box x={0} y={0} label="Database" accent />
        </g>
      </svg>
      <div
        aria-hidden
        className={`${float} mx-auto flex gap-4 px-4 py-1.5 text-xs text-[#9b9ca6]`}
      >
        <span>Zoom</span>
        <span>Fit</span>
        <span>Undo</span>
        <span>Redo</span>
      </div>
    </>
  );
}

const icons = [
  ["Server", "M4 4h16v6H4zM4 14h16v6H4z"],
  ["Cloud", "M7 18a4 4 0 010-8 6 6 0 0111 2 3 3 0 010 6z"],
  ["Lock", "M6 11h12v9H6zM8 11V8a4 4 0 018 0v3"],
  ["Mail", "M3 6h18v12H3zM3 7l9 7 9-7"],
  ["Card", "M3 5h18v14H3zM3 10h18"],
  ["User", "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1-8 15-8 16 0"],
];

function Icons() {
  const [picked, setPicked] = useState("Server");
  return (
    <div className="grid grid-cols-3 gap-2">
      {icons.map(([name, d]) => (
        <button
          key={name}
          aria-pressed={picked === name}
          onClick={() => setPicked(name)}
          className={`flex h-20 flex-col items-center justify-center gap-2 rounded-xl border bg-[#22242b] text-xs ${picked === name ? "border-[#ff4d6d] text-[#ff4d6d]" : "border-white/10 text-[#9b9ca6]"}`}
        >
          <svg
            viewBox="0 0 24 24"
            className="size-6"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.6}
          >
            <path d={d} />
          </svg>
          {name}
        </button>
      ))}
    </div>
  );
}

function Cursor({
  x,
  y,
  name,
  color,
}: Point & { name: string; color: string }) {
  return (
    <motion.div
      className="pointer-events-none absolute"
      initial={false}
      animate={{ left: `${x * 100}%`, top: `${y * 100}%` }}
      transition={{ duration: 0.12, ease: "linear" }}
    >
      <svg viewBox="0 0 16 16" className="size-4" fill={color}>
        <path d="M1 1l5.5 14 2-6.5L15 6.5z" />
      </svg>
      <span
        className="ml-3 whitespace-nowrap rounded-full px-2 py-0.5 text-xs text-[#16181d]"
        style={{ background: color }}
      >
        {name}
      </span>
    </motion.div>
  );
}

// stand-ins shown while nobody else is here
function Demo() {
  const [step, setStep] = useState(0);
  const calm = useReducedMotion();
  useEffect(() => {
    if (calm) return;
    const id = setInterval(() => setStep((s) => s + 1), 1800);
    return () => clearInterval(id);
  }, [calm]);
  const path = [
    [0.2, 0.2],
    [0.45, 0.65],
    [0.7, 0.25],
    [0.35, 0.75],
  ];
  const [a, b] = [path[step % 4], path[(step + 2) % 4]];
  return (
    <>
      <Cursor x={a[0]} y={a[1]} name="Demo: Asha" color="#ff4d6d" />
      <Cursor x={b[0]} y={b[1]} name="Demo: Ravi" color="#ece9e2" />
    </>
  );
}

function Board({
  others = [],
  onMove,
  children,
}: {
  others?: { id: number; cursor: Point }[];
  onMove?: (p: Point | null) => void;
  children?: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const r = box.current!.getBoundingClientRect();
    onMove?.({
      x: (e.clientX - r.left) / r.width,
      y: (e.clientY - r.top) / r.height,
    });
  };
  return (
    <div
      ref={box}
      onPointerMove={move}
      onPointerLeave={() => onMove?.(null)}
      className={`absolute inset-0 flex items-center ${dots}`}
    >
      <svg viewBox="0 0 600 200" className="w-full">
        <Edge d="M170 100H245M355 100H430" />
        <Box x={60} y={82} label="Your doc" />
        <Box x={245} y={82} label="Shared canvas" accent />
        <Box x={430} y={82} label="Your team" />
      </svg>
      {others.length === 0 && <Demo />}
      {others.map((o) => (
        <Cursor
          key={o.id}
          {...o.cursor}
          name={`Guest ${o.id}`}
          color="#ff4d6d"
        />
      ))}
      {children}
    </div>
  );
}

function Room({
  useOthers,
  useUpdateMyPresence,
}: Pick<NonNullable<typeof live>, "useOthers" | "useUpdateMyPresence">) {
  const others = useOthers();
  const update = useUpdateMyPresence();
  const here = others.flatMap((o) =>
    o.presence.cursor
      ? [{ id: o.connectionId, cursor: o.presence.cursor }]
      : [],
  );
  return (
    <Board others={here} onMove={(cursor) => update({ cursor })}>
      <span className="absolute right-3 top-3 rounded-full bg-white/10 px-3 py-1 text-xs">
        {others.length + 1} online
      </span>
    </Board>
  );
}

export default function Bento() {
  return (
    <div className="grid gap-3 md:grid-cols-3 [&_*]:font-[Satoshi,sans-serif]!">
      <link
        rel="stylesheet"
        href="https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700&display=swap"
        precedence="default"
      />
      <Card
        title="Chains become graphs"
        text="Repeat a name and it stays one box with more arrows."
      >
        <Chains />
      </Card>
      <Card
        wide
        title="Docs that hold diagrams"
        text="Write and draw in one workspace. Switch between Doc, Both and Diagram views."
      >
        <Views />
      </Card>
      <Card
        title="A first draft in seconds"
        text="Describe a flow in plain words, or point the AI at your doc."
      >
        <Draft />
      </Card>
      <Card
        wide
        panel={dots}
        title="A canvas you can move"
        text="Drag any box and arrows follow. Zoom, fit, undo and redo."
      >
        <Movable />
      </Card>
      <Card
        title="Icons for real systems"
        text="Servers, clouds, locks, mail, cards and more, ready to drop in."
      >
        <Icons />
      </Card>
      <Card
        wide
        title="Live collaboration"
        text="Write and draw together, and see where everyone is. Move your pointer over the board."
      >
        {live ? (
          <live.RoomProvider
            id="chalk-landing"
            initialPresence={{ cursor: null }}
          >
            <Room
              useOthers={live.useOthers}
              useUpdateMyPresence={live.useUpdateMyPresence}
            />
          </live.RoomProvider>
        ) : (
          <Board />
        )}
      </Card>
    </div>
  );
}
