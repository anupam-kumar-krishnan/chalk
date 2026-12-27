"use client";
import { useState } from "react";
import { motion, MotionConfig } from "motion/react";

const box = "rounded-xl border border-white/10 bg-[#1f2026]";
const blue = "#60a5fa",
  yellow = "#facc15",
  red = "#ff4d6d",
  green = "#4ade80",
  purple = "#a78bfa";

// title, description, x, y, colour
const nodes = [
  ["Client", "Browser or mobile app", 220, 10, blue],
  ["API Gateway", "Auth and rate limiting", 220, 105, yellow],
  ["URL Service", "Shortens and redirects", 220, 210, yellow],
  ["Key Generator", "Unique ID to Base62", 440, 210, purple],
  ["Redis Cache", "Hot code → URL pairs", 0, 335, red],
  ["URL Database", "Source of truth", 220, 335, green],
  ["Click Queue", "Async click events", 440, 335, purple],
  ["Analytics", "Counts, referrers, geo", 440, 435, blue],
] as const;

// path, label, label x, label y
const edges = [
  ["M320 66V105", "HTTPS", 328, 90],
  ["M320 161V210", "/urls, /{code}", 328, 190],
  ["M420 238H440", "", 0, 0],
  ["M250 266L100 335", "1. lookup", 112, 300],
  ["M320 266V335", "2. on miss", 328, 305],
  ["M390 266L540 335", "click event", 478, 298],
  ["M540 391V435", "batch", 548, 418],
] as const;

const tools = [
  "M6 4l12 7-5 1.5-2.5 5z",
  "M5 5h14v14H5z",
  "M12 4a8 8 0 100 16 8 8 0 000-16z",
  "M6 18L18 6M9 6h9v9",
  "M4 20l1-4L16 5l3 3L8 19z",
  "M4 7h10M9 7v11M14 12h6M17 12v6",
];

const H = ({ children }: { children: string }) => (
  <h3 className="mb-2 mt-6 text-lg font-bold">{children}</h3>
);
const Code = ({ children }: { children: string }) => (
  <pre
    className={`overflow-x-auto p-3 font-mono text-xs leading-6 text-[#8ecdf7] ${box}`}
  >
    {children}
  </pre>
);

function Doc({ split }: { split: boolean }) {
  return (
    <div
      tabIndex={0}
      className={`h-130 w-full min-w-0 overflow-y-auto p-5 leading-6 text-[#c4c4cc] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${split ? "md:w-(--split) md:shrink-0" : ""}`}
    >
      <h3 className="text-2xl font-bold text-[#ece9e2]">URL Shortener</h3>
      <p className="mt-2">
        Turn long links into short ones, redirect fast and count every click.
      </p>

      <H>API</H>
      <Code>{`POST /urls      { "longUrl": "https://..." }
201 Created     { "code": "aZ4kP9q" }

GET /aZ4kP9q
302 Found       Location: https://...`}</Code>

      <H>Redirect flow</H>
      <ol className="list-decimal space-y-1 pl-5">
        <li>
          Look up the code in <b>Redis</b>.
        </li>
        <li>
          On a miss, read the <b>database</b> and fill the cache.
        </li>
        <li>Queue a click event, so analytics never slows the redirect.</li>
      </ol>

      <H>Data model</H>
      <Code>{`urls
  code        varchar(7)  primary key
  long_url    text        not null
  user_id     uuid
  created_at  timestamp
  expires_at  timestamp   nullable`}</Code>

      <H>Key decisions</H>
      <ul className="list-disc space-y-1 pl-5">
        <li>7 Base62 characters give about 3.5 trillion codes.</li>
        <li>
          Encoding a unique ID avoids collisions. Scramble it if codes must be
          hard to guess.
        </li>
        <li>
          Use 302, not 301, so browsers keep asking us and clicks get counted.
        </li>
        <li>Validate URLs and rate limit creation to curb abuse.</li>
      </ul>

      <H>Scale estimate</H>
      <ul className="list-disc space-y-1 pl-5">
        <li>100M new links a month is about 40 writes per second.</li>
        <li>
          At 100 reads per write, that is about 4,000 redirects per second.
        </li>
        <li>Over 5 years: 6B rows, about 3 TB at 500 bytes each.</li>
      </ul>
    </div>
  );
}

export default function UrlBoard() {
  const [view, setView] = useState("Both");
  const [drawn, setDrawn] = useState(true);
  const [run, setRun] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [tool, setTool] = useState(0);
  const [split, setSplit] = useState(50); // doc width in %
  const resize = (v: number) => setSplit(Math.min(70, Math.max(30, v)));
  const draw = () => {
    setDrawn(true);
    setRun((r) => r + 1);
  };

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

        <div
          className="flex flex-col md:flex-row"
          style={{ "--split": `${split}%` } as React.CSSProperties}
        >
          {view !== "Diagram" && <Doc split={view === "Both"} />}
          {view === "Both" && (
            <div
              role="separator"
              aria-orientation="vertical"
              aria-label="Resize doc and diagram"
              aria-valuenow={Math.round(split)}
              aria-valuemin={30}
              aria-valuemax={70}
              tabIndex={0}
              className="relative hidden w-1 shrink-0 cursor-col-resize touch-none select-none bg-white/10 transition-colors before:absolute before:-inset-x-1 before:inset-y-0 hover:bg-[#ff4d6d] focus-visible:bg-[#ff4d6d] active:bg-[#ff4d6d] md:block"
              onPointerDown={(e) => {
                e.preventDefault();
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
                const r =
                  e.currentTarget.parentElement!.getBoundingClientRect();
                resize(((e.clientX - r.left) / r.width) * 100);
              }}
              onDoubleClick={() => setSplit(50)}
              onKeyDown={(e) => {
                if (e.key === "ArrowLeft") resize(split - 5);
                if (e.key === "ArrowRight") resize(split + 5);
              }}
            />
          )}
          {view !== "Doc" && (
            <div className="flex h-130 min-w-0 flex-col md:flex-1">
              <div className="relative flex-1 overflow-hidden bg-[radial-gradient(#ffffff1f_1px,transparent_1px)] bg-size-[24px_24px]">
                <div className="absolute inset-0 overflow-auto py-3 pl-16 pr-3">
                  {drawn && (
                    <svg
                      key={run}
                      viewBox="-4 0 648 500"
                      className="mx-auto"
                      style={{ width: `${zoom * 100}%`, maxWidth: 648 * zoom }}
                      role="img"
                      aria-label="URL shortener architecture"
                    >
                      <defs>
                        <marker
                          id="url-tip"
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
                      {edges.map(([d, label, x, y], i) => (
                        <g key={d}>
                          <motion.path
                            d={d}
                            stroke="#9b9ca6"
                            strokeWidth={1.5}
                            markerEnd="url(#url-tip)"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ delay: 0.3 + i * 0.12 }}
                          />
                          <text x={x} y={y} fontSize={12} fill="#ece9e2">
                            {label}
                          </text>
                        </g>
                      ))}
                      {nodes.map(([title, desc, x, y, c], i) => (
                        <motion.g
                          key={title}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: i * 0.08 }}
                        >
                          <rect
                            x={x}
                            y={y}
                            width={200}
                            height={56}
                            rx={10}
                            fill="#1f2026"
                          />
                          <rect
                            x={x}
                            y={y}
                            width={200}
                            height={56}
                            rx={10}
                            fill={c}
                            fillOpacity={0.18}
                            stroke={c}
                            strokeWidth={1.5}
                          />
                          <text
                            x={x + 100}
                            y={y + 24}
                            textAnchor="middle"
                            fontSize={15}
                            fontWeight={600}
                            fill={c}
                          >
                            {title}
                          </text>
                          <text
                            x={x + 100}
                            y={y + 43}
                            textAnchor="middle"
                            fontSize={12}
                            fill="#ece9e2"
                          >
                            {desc}
                          </text>
                        </motion.g>
                      ))}
                    </svg>
                  )}
                  {!drawn && (
                    <p className="flex h-full items-center justify-center text-center text-[#9b9ca6]">
                      Canvas cleared. Draw from the doc to bring it back.
                    </p>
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
                  <button onClick={() => setZoom(1)}>Reset</button>
                </div>
              </div>
              <div className="border-t border-white/10 p-3">
                <div className="flex gap-2">
                  <input
                    aria-label="Describe a system"
                    defaultValue="URL shortener with a cache and a database"
                    className={`min-w-0 flex-1 px-3 ${box}`}
                  />
                  <button
                    disabled
                    onClick={draw}
                    className="rounded-xl bg-[#ff4d6d] px-4 py-2.5 font-semibold text-[#16181d]"
                  >
                    Generate diagram
                  </button>
                </div>
                <div className="mt-2 flex gap-4 text-xs text-[#9b9ca6] underline">
                  <button onClick={draw}>Draw from my doc</button>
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
