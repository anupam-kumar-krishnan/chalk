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
  <g fill="currentColor" fontSize="9">
    <text x="16" y="22" fontSize="13" fontWeight="bold">
      Weekly sync
    </text>
    <text x="16" y="38">
      Agenda for this meeting.
    </text>
    {[
      "Review last week’s tasks",
      "Plan the next release",
      "Open questions",
    ].map((line, i) => (
      <g key={line}>
        <rect
          x="16"
          y={46 + i * 23}
          width="288"
          height="19"
          rx="3"
          fill="#9ca3af"
          opacity="0.15"
        />
        <text x="24" y={59 + i * 23} fontFamily="monospace">
          {line}
        </text>
      </g>
    ))}
    <text x="16" y="134" fontSize="13" fontWeight="bold">
      1. Decisions
    </text>
    <text x="16" y="149">
      Record what was agreed and who owns it.
    </text>
    <text x="16" y="170" fontSize="13" fontWeight="bold">
      2. Next steps
    </text>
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
              className="relative w-72 shrink-0 snap-start overflow-hidden lg:w-[calc((100%-1rem)/2)] xl:w-[calc((100%-3rem)/4)] rounded-lg border border-line text-left hover:border-pop disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:border-line"
            >
              <svg
                viewBox="0 0 320 190"
                fill="none"
                className="h-44 w-full border-b border-line bg-ink text-paper"
                aria-hidden
              >
                {t.art}
              </svg>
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
