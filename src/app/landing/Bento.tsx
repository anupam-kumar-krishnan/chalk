"use client";
import { ReactNode, useState, useEffect } from "react";
import Link from "next/link";
import { motion, MotionConfig, useReducedMotion } from "motion/react";

const box = "rounded-xl border border-white/10 bg-[#22242b]";
const pink = "bg-[#ff4d6d] text-[#16181d]";
const off = "bg-[#ece9e2] text-[#16181d]";
const dots =
  "bg-[radial-gradient(#ffffff14_1px,transparent_1px)] bg-size-[18px_18px]";

function Card({
  title,
  text,
  span,
  children,
}: {
  title: string;
  text: string;
  span: string;
  children: ReactNode;
}) {
  return (
    <article
      className={`flex min-w-0 flex-col rounded-2xl border border-white/10 bg-[#1c1e24] p-4 transition-colors hover:border-white/20 ${span}`}
    >
      <h3 className="text-lg font-bold">{title}</h3>
      <p className="mt-1 max-w-xl text-sm text-[#9b9ca6]">{text}</p>
      <div className="mt-auto pt-4">
        <div className="flex h-64 flex-col justify-center overflow-hidden rounded-xl bg-[#16181d] p-3">
          {children}
        </div>
      </div>
    </article>
  );
}

function Node({
  x,
  y,
  label,
  accent,
}: {
  x: number;
  y: number;
  label: string;
  accent?: boolean;
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width="90"
        height="32"
        rx="8"
        fill="#22242b"
        stroke={accent ? "#ff4d6d" : "#8b8d98"}
      />
      <text
        x={x + 45}
        y={y + 20}
        textAnchor="middle"
        fontSize="12"
        fill="#ece9e2"
      >
        {label}
      </text>
    </g>
  );
}

const Line = ({ d }: { d: string }) => (
  <motion.path
    d={d}
    fill="none"
    stroke="#8b8d98"
    strokeWidth="1.5"
    initial={{ pathLength: 0 }}
    whileInView={{ pathLength: 1 }}
    viewport={{ once: true }}
    transition={{ duration: 0.8 }}
  />
);

function Views() {
  const [view, setView] = useState("Both");
  return (
    <div className={`${box} flex h-full flex-col`}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-3 py-2">
        <b className="text-sm">URL shortener</b>
        <div className="flex gap-1 rounded-full bg-white/5 p-1 text-xs">
          {["Doc", "Both", "Diagram"].map((v) => (
            <button
              key={v}
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={`rounded-full px-3 py-1 ${view === v ? off : "text-[#9b9ca6]"}`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>
      <div className="flex min-h-0 flex-1">
        {view !== "Diagram" && (
          <div className="min-w-0 flex-1 space-y-2 p-3 text-xs leading-relaxed text-[#9b9ca6]">
            <b className="block text-[#ece9e2]">Redirect path</b>
            <p>The service looks up the short code in the cache.</p>
            <p>On a miss, it reads from the database.</p>
          </div>
        )}
        {view !== "Doc" && (
          <svg viewBox="0 0 220 160" className={`min-w-0 flex-1 ${dots}`}>
            <Line d="M110 44V68M95 100L55 120M125 100L165 120" />
            <Node x={65} y={12} label="Client" />
            <Node x={65} y={68} label="URL service" accent />
            <Node x={10} y={120} label="Cache" />
            <Node x={120} y={120} label="Database" />
          </svg>
        )}
      </div>
    </div>
  );
}

function Chain() {
  return (
    <>
      <div className={`${box} flex items-center gap-2 p-2 text-xs`}>
        <code className="min-w-0 flex-1 truncate">
          Orders -&gt; Payments, Inventory
        </code>
        <span className={`rounded-md px-2 py-1 font-bold ${pink}`}>Draw</span>
      </div>
      <svg viewBox="0 0 220 150" className="mt-3 w-full">
        <Line d="M100 75C115 75 110 36 125 36M100 75C115 75 110 114 125 114" />
        <Node x={10} y={59} label="Orders" accent />
        <Node x={125} y={20} label="Payments" />
        <Node x={125} y={98} label="Inventory" />
      </svg>
    </>
  );
}

function Toolbar() {
  const [tool, setTool] = useState("Select");
  const [color, setColor] = useState("#ff4d6d");
  return (
    <>
      <div className={`${box} flex flex-wrap justify-center gap-1 p-1 text-xs`}>
        {["Select", "Box", "Arrow", "Pen", "Icons"].map((t) => (
          <button
            key={t}
            aria-pressed={tool === t}
            onClick={() => setTool(t)}
            className={`rounded-lg px-2 py-1 ${tool === t ? off : "text-[#9b9ca6]"}`}
          >
            {t}
          </button>
        ))}
      </div>
      <svg
        viewBox="0 0 220 120"
        className={`my-2 min-h-0 w-full flex-1 ${dots}`}
      >
        <Line d="M100 36C130 36 90 90 120 90" />
        <rect
          x="10"
          y="20"
          width="90"
          height="32"
          rx="16"
          fill={`${color}22`}
          stroke={color}
        />
        <text x="55" y="40" textAnchor="middle" fontSize="12" fill="#ece9e2">
          Gateway
        </text>
        <Node x={120} y={74} label="Queue" />
      </svg>
      <div className="flex justify-center gap-2">
        {["#ff4d6d", "#60a5fa", "#4ade80", "#facc15"].map((c) => (
          <button
            key={c}
            aria-label={`Use colour ${c}`}
            aria-pressed={color === c}
            onClick={() => setColor(c)}
            style={{ background: c }}
            className={`size-5 rounded-full ${color === c ? "ring-2 ring-[#ece9e2]" : ""}`}
          />
        ))}
      </div>
    </>
  );
}

function Share() {
  const [revoked, setRevoked] = useState(false);
  return (
    <div className={`${box} mx-auto w-full max-w-md space-y-3 p-4 text-sm`}>
      <div className="flex items-center justify-between">
        <b>Share doc</b>
        <span className="flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-xs">
          <svg
            viewBox="0 0 24 24"
            className="size-3"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M6 11h12v9H6zM8 11V8a4 4 0 018 0v3" />
          </svg>
          Private
        </span>
      </div>
      <div className="flex gap-2 text-xs">
        <span className="min-w-0 flex-1 truncate rounded-lg border border-white/10 bg-[#16181d] px-3 py-2">
          ravi@team.dev
        </span>
        <span className={`shrink-0 rounded-lg px-3 py-2 font-bold ${pink}`}>
          Send invite
        </span>
      </div>
      <div className="flex items-center gap-3 border-t border-white/10 pt-3">
        <span
          className={`flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${off}`}
        >
          A
        </span>
        <span className="min-w-0 flex-1 truncate">
          Asha
          <span className="block text-xs text-[#9b9ca6]">
            {revoked ? "Access removed" : "Can edit"}
          </span>
        </span>
        <button
          onClick={() => setRevoked(!revoked)}
          className="rounded-lg border border-pop/50 px-3 py-1 text-xs text-pop"
        >
          {revoked ? "Undo" : "Revoke"}
        </button>
      </div>
    </div>
  );
}

function Cursor({
  name,
  color,
  x,
  y,
}: {
  name: string;
  color: string;
  x: string[];
  y: string[];
}) {
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute"
      initial={{ left: x[0], top: y[0] }}
      animate={{ left: x, top: y }}
      transition={{ duration: 7, repeat: Infinity, repeatType: "mirror" }}
    >
      <svg viewBox="0 0 16 16" className="size-4" fill={color}>
        <path d="M1 1l5.5 14 2-6.5L15 6.5z" />
      </svg>
      <span
        className="ml-3 rounded-full px-2 py-0.5 text-xs text-[#16181d]"
        style={{ background: color }}
      >
        {name}
      </span>
    </motion.div>
  );
}

function Multiplayer() {
  return (
    <div className={`relative flex h-full items-center ${dots}`}>
      <svg viewBox="0 0 320 120" className="w-full">
        <Line d="M110 60H210" />
        <Node x={20} y={44} label="API" />
        <Node x={210} y={44} label="Database" accent />
      </svg>
      <Cursor
        name="Asha"
        color="#ff4d6d"
        x={["12%", "38%", "22%"]}
        y={["62%", "54%", "18%"]}
      />
      <Cursor
        name="Ravi"
        color="#ece9e2"
        x={["72%", "58%", "76%"]}
        y={["20%", "68%", "60%"]}
      />
    </div>
  );
}

const templates = [
  ["HLD", "System design overview"],
  ["LLD", "Classes and interfaces"],
  ["User Flow", "Screens and decisions"],
  ["Daily Sync", "Updates and blockers"],
];

function Templates() {
  const [picked, setPicked] = useState("HLD");
  return (
    <div className="space-y-2">
      {templates.map(([name, note]) => (
        <button
          key={name}
          aria-pressed={picked === name}
          onClick={() => setPicked(name)}
          className={`${box} flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm ${picked === name ? "border-pop!" : ""}`}
        >
          <b>{name}</b>
          <span className="truncate text-xs text-[#9b9ca6]">{note}</span>
        </button>
      ))}
      <Link
        href="/login"
        className={`block rounded-lg py-2 text-center text-sm font-bold ${pink}`}
      >
        Use template
      </Link>
    </div>
  );
}

const notes = [
  ["Launch plan", "Edited today"],
  ["Salary notes", "Edited yesterday"],
  ["Product ideas", "Edited Monday"],
];

function PinLock() {
  const [step, setStep] = useState(0);
  const still = useReducedMotion();
  const open = step > 4;

  useEffect(() => {
    if (still) return;
    const timer = setInterval(() => setStep((s) => (s + 1) % 10), 500);
    return () => clearInterval(timer);
  }, [still]);

  return (
    <div
      className={`${box} mx-auto flex h-full w-full max-w-2xl flex-col overflow-hidden`}
    >
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2 text-sm">
        <b>Private</b>
        <span
          className={`rounded-full px-3 py-0.5 text-xs ${open ? "bg-white/10" : pink}`}
        >
          {open ? "Unlocked" : "Locked"}
        </span>
      </div>
      <div className="relative min-h-0 flex-1">
        <ul
          aria-hidden={!open}
          className={`px-4 transition duration-500 ${open ? "" : "blur-sm select-none opacity-40"}`}
        >
          {notes.map(([name, time]) => (
            <li
              key={name}
              className="flex justify-between gap-3 border-b border-white/10 py-3 text-sm last:border-0"
            >
              <span>{name}</span>
              <span className="text-xs text-[#9b9ca6]">{time}</span>
            </li>
          ))}
        </ul>
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3"
          animate={{ opacity: open ? 0 : 1, scale: open ? 0.95 : 1 }}
        >
          <b className="text-sm">Enter Your PIN</b>
          <div className="flex gap-2">
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className={`flex size-11 items-center justify-center rounded-lg border bg-[#16181d] ${i < step ? "border-pop" : "border-white/15"}`}
              >
                {i < step && <span className="size-2.5 rounded-full bg-pop" />}
              </span>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default function Bento() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6 **:font-[Satoshi,sans-serif]!">
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700&display=swap"
          precedence="default"
        />
        <Card
          span="lg:col-span-4"
          title="Docs and diagrams in one workspace"
          text="Write and draw side by side. Switch between Doc, Both and Diagram views so your notes and canvas never drift apart."
        >
          <Views />
        </Card>
        <Card
          span="lg:col-span-2"
          title="Text to diagram"
          text="Describe a system or type a chain. Repeated names stay one box."
        >
          <Chain />
        </Card>
        <Card
          span="lg:col-span-2"
          title="Make every diagram yours"
          text="Change shapes and colours, sketch, add icons and redraw arrows, with full undo and redo."
        >
          <Toolbar />
        </Card>
        <Card
          span="lg:col-span-4"
          title="Private by default"
          text="Keep docs inside your workspace, invite teammates by email, or revoke access in 2 clicks."
        >
          <Share />
        </Card>
        <Card
          span="lg:col-span-3"
          title="Edit together, live"
          text="Powered by Liveblocks. Write and move nodes together with live cursors and instant sync."
        >
          <Multiplayer />
        </Card>
        <Card
          span="lg:col-span-3"
          title="1-click templates"
          text="Copy a ready-made doc for system design, APIs, user flows or your daily sync."
        >
          <Templates />
        </Card>
        <Card
          span="md:col-span-2 lg:col-span-6"
          title="Private notes with PIN lock"
          text="Lock sensitive notes behind a 4-digit PIN, with titles and content encrypted. Forgot it? Sign in again and reset it."
        >
          <PinLock />
        </Card>
      </div>
    </MotionConfig>
  );
}
