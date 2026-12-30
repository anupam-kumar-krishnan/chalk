"use client";
import { useEffect, useRef, useState } from "react";
import TemplateDiagram from "@/components/TemplateDiagram";
import * as systemDesign from "@/lib/systemDesignTemplate";
import * as userFlow from "@/lib/userFlowTemplate";
import * as apiDesign from "@/lib/apiDesignTemplate";
import * as lldDesign from "@/lib/lld-template";

// a small copy of a template's diagram, drawn from the same shapes as its page
const diagramArt = (
  { shapes, bounds: b }: Pick<typeof userFlow, "shapes" | "bounds">,
  id: string,
) => (
  <svg
    x="10"
    y="10"
    width="300"
    height="170"
    viewBox={`${b.x} ${b.y} ${b.w} ${b.h}`}
  >
    <TemplateDiagram shapes={shapes} id={id} />
  </svg>
);

const notesArt = (
  <g fill="currentColor" fontSize="8">
    {/* Left Half: Weekly Sync Doc */}
    <text x="12" y="22" fontSize="11" fontWeight="bold">
      Weekly Sync
    </text>
    <text x="12" y="34" opacity="0.7" fontSize="6.5">
      Goal: Unblock Beta release.
    </text>

    {[
      "1. Sprint & Kanban review",
      "2. Triage open bugs",
      "3. Lock release scope",
    ].map((line, i) => (
      <g key={line}>
        <rect
          x="12"
          y={42 + i * 19}
          width="124"
          height="15"
          rx="2.5"
          fill="#9ca3af"
          opacity="0.15"
        />
        <text x="16" y={52 + i * 19} fontFamily="monospace" fontSize="6.2">
          {line}
        </text>
      </g>
    ))}

    <text x="12" y="114" fontSize="9.5" fontWeight="bold">
      1. Decisions
    </text>
    <text x="12" y="126" opacity="0.8" fontSize="6.5">
      • Beta scope locked
    </text>
    <text x="12" y="136" opacity="0.8" fontSize="6.5">
      • Design sign-off Thu
    </text>

    <text x="12" y="156" fontSize="9.5" fontWeight="bold">
      2. Next steps
    </text>
    <text x="12" y="168" opacity="0.7" fontSize="6.5">
      • Patch P1 bugs (@alex)
    </text>

    {/* Vertical Split Divider */}
    <line
      x1="144"
      y1="10"
      x2="144"
      y2="180"
      stroke="#9ca3af"
      strokeOpacity="0.2"
      strokeWidth="1"
    />

    {/* Right Half: 3-Column Kanban Board */}
    {/* Column 1: To do (Blue) */}
    <g>
      <rect
        x="150"
        y="14"
        width="50"
        height="162"
        rx="4"
        fill="#9ca3af"
        opacity="0.08"
      />
      <text x="154" y="25" fontSize="6" fontWeight="bold" fill="#60a5fa">
        To do
      </text>
      <rect
        x="153"
        y="31"
        width="44"
        height="22"
        rx="2.5"
        fill="#3b82f6"
        fillOpacity="0.18"
        stroke="#3b82f6"
        strokeOpacity="0.5"
        strokeWidth="0.7"
      />
      <text x="156" y="40" fontSize="4.6" fontWeight="bold" fill="#93c5fd">
        Prepare agenda
      </text>
      <text x="156" y="48" fontSize="4.2" opacity="0.7">
        Collect topics
      </text>

      <rect
        x="153"
        y="57"
        width="44"
        height="22"
        rx="2.5"
        fill="#3b82f6"
        fillOpacity="0.18"
        stroke="#3b82f6"
        strokeOpacity="0.5"
        strokeWidth="0.7"
      />
      <text x="156" y="66" fontSize="4.6" fontWeight="bold" fill="#93c5fd">
        Book next sync
      </text>
      <text x="156" y="74" fontSize="4.2" opacity="0.7">
        Send invite
      </text>
    </g>

    {/* Column 2: In progress (Purple) */}
    <g>
      <rect
        x="204"
        y="14"
        width="52"
        height="162"
        rx="4"
        fill="#9ca3af"
        opacity="0.08"
      />
      <text x="208" y="25" fontSize="6" fontWeight="bold" fill="#c084fc">
        In progress
      </text>
      <rect
        x="207"
        y="31"
        width="46"
        height="22"
        rx="2.5"
        fill="#a855f7"
        fillOpacity="0.18"
        stroke="#a855f7"
        strokeOpacity="0.5"
        strokeWidth="0.7"
      />
      <text x="210" y="40" fontSize="4.6" fontWeight="bold" fill="#d8b4fe">
        Fix open bugs
      </text>
      <text x="210" y="48" fontSize="4.2" opacity="0.7">
        From last week
      </text>

      <rect
        x="207"
        y="57"
        width="46"
        height="22"
        rx="2.5"
        fill="#a855f7"
        fillOpacity="0.18"
        stroke="#a855f7"
        strokeOpacity="0.5"
        strokeWidth="0.7"
      />
      <text x="210" y="66" fontSize="4.6" fontWeight="bold" fill="#d8b4fe">
        Review designs
      </text>
      <text x="210" y="74" fontSize="4.2" opacity="0.7">
        Needs feedback
      </text>
    </g>

    {/* Column 3: Done (Green) */}
    <g>
      <rect
        x="260"
        y="14"
        width="48"
        height="162"
        rx="4"
        fill="#9ca3af"
        opacity="0.08"
      />
      <text x="264" y="25" fontSize="6" fontWeight="bold" fill="#4ade80">
        Done
      </text>
      <rect
        x="263"
        y="31"
        width="42"
        height="22"
        rx="2.5"
        fill="#22c55e"
        fillOpacity="0.18"
        stroke="#22c55e"
        strokeOpacity="0.5"
        strokeWidth="0.7"
      />
      <text x="266" y="40" fontSize="4.6" fontWeight="bold" fill="#86efac">
        Share notes
      </text>
      <text x="266" y="48" fontSize="4.2" opacity="0.7">
        Sent to team
      </text>
    </g>
  </g>
);

const templates = [
  {
    name: "System design",
    about: "Map services, databases and how they connect.",
    art: diagramArt(systemDesign, "tpl-system"),
  },
  {
    name: "API design",
    about: "Plan endpoints, errors and the request flow.",
    art: diagramArt(apiDesign, "tpl-api"),
    pro: true,
  },
  {
    name: "Low-level design",
    about: "Model classes and how they relate.",
    art: diagramArt(lldDesign, "tpl-lld"),
    pro: true,
  },
  {
    name: "User flow",
    about: "Plan each step a user takes, from start to finish.",
    art: diagramArt(userFlow, "tpl-card"),
  },
  {
    name: "Meeting notes",
    about: "Capture the agenda, decisions and next steps.",
    art: notesArt,
  },
];

// cards that open a read-only page
const routes: Record<string, string> = {
  "System design": "/templates/system-design",
  "User flow": "/templates/user-flow",
  "Meeting notes": "/templates/meeting-notes",
  "API design": "/templates/api-design",
  "Low-level design": "/templates/lld-design",
};

export default function Templates({
  disabled,
  onChange,
  toast,
}: {
  disabled: boolean;
  onChange: () => Promise<void>;
  toast: (message: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [opening, setOpening] = useState("");

  useEffect(() => {
    const reset = () => setOpening("");
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  const track = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ left: false, right: false });

  // show an arrow only when there's something more on that side
  const updateEdges = () => {
    const el = track.current!;
    setEdge({
      left: el.scrollLeft > 4,
      right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4,
    });
  };
  useEffect(() => {
    updateEdges();
    window.addEventListener("resize", updateEdges);
    return () => window.removeEventListener("resize", updateEdges);
  }, []);

  const slide = (dir: 1 | -1) =>
    track.current!.scrollBy({
      left: dir * (track.current!.clientWidth / 4),
      behavior: "smooth",
    });

  const arrowBtn =
    "absolute top-[calc(50%-0.25rem)] z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-line bg-panel text-xl shadow-lg hover:border-pop hover:text-pop";

  const use = async (name: string) => {
    // opens the read-only page; a file is only made when you duplicate it
    if (name in routes) {
      setOpening(name);
      window.location.href = routes[name];
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/files", { method: "POST" });
      const data = await res.json();
      if (!res.ok) return toast(data.error);
      const named = await fetch(`/api/files/${data.id}`, {
        method: "PATCH",
        body: JSON.stringify({ title: name }),
      });
      await onChange();
      toast(named.ok ? "File created!" : "File created, but not named.");
    } catch {
      toast("Couldn't create the file. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section aria-labelledby="templates" className="px-4 pt-6 pb-2 md:px-8">
      <h2 id="templates" className="mb-3 text-lg font-bold">
        Templates
      </h2>
      <div className="relative">
        {edge.left && (
          <button
            aria-label="Previous templates"
            className={`${arrowBtn} -left-3`}
            onClick={() => slide(-1)}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M15 6l-6 6 6 6" />
            </svg>
          </button>
        )}
        {edge.right && (
          <button
            aria-label="Next templates"
            className={`${arrowBtn} -right-3`}
            onClick={() => slide(1)}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M9 6l6 6-6 6" />
            </svg>
          </button>
        )}
        <div
          ref={track}
          onScroll={updateEdges}
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 scrollbar-none"
        >
          {templates.map((t) => (
            <button
              key={t.name}
              onClick={() => use(t.name)}
              disabled={!(t.name in routes) && (disabled || busy)}
              className="group relative w-72 shrink-0 snap-start overflow-hidden lg:w-[calc((100%-1rem)/2)] xl:w-[calc((100%-3rem)/4)] rounded-lg border border-line text-left hover:border-pop disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:border-line"
            >
              <span className="relative block h-44 overflow-hidden border-b border-line bg-ink">
                <svg
                  viewBox="0 0 320 190"
                  fill="none"
                  className={`h-full w-full text-paper ${"pro" in t ? "scale-105 opacity-70 blur-[2px]" : ""}`}
                  aria-hidden
                >
                  {t.art}
                </svg>
                {/* lock over Pro previews */}
                {"pro" in t && (
                  <span className="absolute inset-0 grid place-items-center bg-linear-to-t from-ink via-ink/40 to-transparent">
                    {/* soft glow behind the pill */}
                    <span className="absolute h-16 w-40 rounded-full bg-pop/20 blur-2xl transition-colors duration-300 group-hover:bg-pop/35" />

                    {/* 1px gradient border */}
                    <span className="relative rounded-full bg-linear-to-b from-paper/40 via-paper/10 to-pop/50 p-px shadow-xl shadow-black/40">
                      <span className="flex items-center gap-2 rounded-full bg-panel/85 py-1.5 pr-4 pl-1.5 backdrop-blur-md">
                        <span className="grid size-7 place-items-center rounded-full bg-linear-to-br from-pop to-pop/60 text-ink">
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.25"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden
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
                        <span className="text-xs font-semibold text-paper">
                          Unlock with Pro
                        </span>
                      </span>
                    </span>
                  </span>
                )}
              </span>
              <span className="block p-3">
                <span className="flex items-center justify-between font-medium">
                  {t.name}
                  {"pro" in t && (
                    <span className="rounded-full bg-pop px-2 py-0.5 text-xs text-ink">
                      Pro
                    </span>
                  )}
                </span>
                <span className="block text-sm text-mute">{t.about}</span>
              </span>

              {/* spinner over the card that was clicked */}
              {opening === t.name && (
                <span
                  role="status"
                  className="absolute inset-0 grid place-items-center bg-black/50"
                >
                  <span className="size-6 animate-spin rounded-full border-2 border-pop border-t-transparent" />
                  <span className="sr-only">Opening {t.name}…</span>
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
