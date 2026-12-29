"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import * as systemDesign from "@/lib/systemDesignTemplate";
import * as userFlow from "@/lib/userFlowTemplate";
import * as meetingNotes from "@/lib/meetingNotesTemplate";
import TemplateDiagram from "@/components/TemplateDiagram";
import * as apiDesign from "@/lib/apiDesignTemplate";
import * as lldDesign from "@/lib/lld-template";
import KanbanBoard, { START } from "@/components/KanbanBoard";

const templates = {
  "system-design": systemDesign,
  "user-flow": userFlow,
  "meeting-notes": meetingNotes,
  "api-design": apiDesign,
  "lld-design": lldDesign,
};
type Template = (typeof templates)[keyof typeof templates];

const MODES = [
  { id: "doc", label: "Docs" },
  { id: "both", label: "Both" },
  { id: "diagram", label: "Diagram" },
] as const;
type Mode = (typeof MODES)[number]["id"];

// moving and zooming only change the view, never the diagram
function Viewer({ template }: { template: Template }) {
  const BOUNDS = template.bounds;
  const svg = useRef<SVGSVGElement>(null);
  const last = useRef<{ x: number; y: number } | null>(null);
  const [view, setView] = useState({ x: 0, y: 0, k: 1 });

  const fit = useCallback(() => {
    const r = svg.current!.getBoundingClientRect();
    if (!r.width || !r.height) return; // hidden or not laid out yet
    const k = Math.min(1.5, r.width / BOUNDS.w, r.height / BOUNDS.h);
    setView({
      k,
      x: (r.width - BOUNDS.w * k) / 2 - BOUNDS.x * k,
      y: (r.height - BOUNDS.h * k) / 2 - BOUNDS.y * k,
    });
  }, [BOUNDS]);

  // fit on open and whenever the panel changes size
  useEffect(() => {
    const observer = new ResizeObserver(fit);
    observer.observe(svg.current!);
    return () => observer.disconnect();
  }, [fit]);

  // zoom while keeping the point (px, py) still
  const zoom = useCallback((factor: number, px?: number, py?: number) => {
    const r = svg.current!.getBoundingClientRect();
    const cx = px ?? r.width / 2;
    const cy = py ?? r.height / 2;
    setView((v) => {
      const k = Math.min(3, Math.max(0.25, v.k * factor));
      return {
        k,
        x: cx - ((cx - v.x) / v.k) * k,
        y: cy - ((cy - v.y) / v.k) * k,
      };
    });
  }, []);

  useEffect(() => {
    const el = svg.current!;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      zoom(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [zoom]);

  const btn =
    "h-8 min-w-8 border border-line bg-panel px-2 text-sm hover:bg-line";

  return (
    <>
      <svg
        ref={svg}
        className="absolute inset-0 h-full w-full cursor-grab touch-none select-none bg-[radial-gradient(var(--color-line)_1px,transparent_1px)] active:cursor-grabbing"
        style={{
          backgroundSize: `${24 * view.k}px ${24 * view.k}px`,
          backgroundPosition: `${view.x}px ${view.y}px`,
        }}
        role="img"
        aria-label={`${template.title} diagram`}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          last.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerMove={(e) => {
          if (!last.current) return;
          const dx = e.clientX - last.current.x;
          const dy = e.clientY - last.current.y;
          last.current = { x: e.clientX, y: e.clientY };
          setView((v) => ({ ...v, x: v.x + dx, y: v.y + dy }));
        }}
        onPointerUp={() => (last.current = null)}
        onPointerCancel={() => (last.current = null)}
      >
        <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
          <TemplateDiagram shapes={template.shapes} id="tpl-view" />
        </g>
      </svg>
      <div className="absolute right-3 bottom-3 flex items-center gap-1">
        <button aria-label="Zoom out" className={btn} onClick={() => zoom(0.8)}>
          −
        </button>
        <span className="w-12 text-center text-xs text-mute">
          {Math.round(view.k * 100)}%
        </span>
        <button aria-label="Zoom in" className={btn} onClick={() => zoom(1.25)}>
          +
        </button>
        <button className={btn} onClick={fit}>
          Fit
        </button>
      </div>
    </>
  );
}

export default function TemplateView({
  name = "system-design",
}: {
  name?: keyof typeof templates;
}) {
  const template = templates[name];
  const { html, shapes, title } = template;
  const hasDiagram = shapes.length > 0;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [split, setSplit] = useState(40);
  const [mode, setMode] = useState<Mode>("both");
  const main = useRef<HTMLElement>(null);
  const [cards, setCards] = useState(START);
  const showDoc = mode !== "diagram";
  const showDiagram = mode !== "doc";

  // the notes keep between 20% and 80% of the width
  const clamp = (v: number) => Math.min(80, Math.max(20, v));
  const resize = (clientX: number) => {
    const r = main.current!.getBoundingClientRect();
    setSplit(clamp(((clientX - r.left) / r.width) * 100));
  };

  const duplicate = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/files", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      const saved = await fetch(`/api/files/${data.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          title,
          content: {
            html,
            shapes,
            ...(name === "meeting-notes" && { kanban: cards }),
          },
        }),
      });
      if (!saved.ok)
        throw new Error("The copy was created but its content didn’t save.");
      window.location.href = `/workspace?id=${data.id}`;
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Couldn’t duplicate. Try again.",
      );
      setBusy(false);
    }
  };

  return (
    <div className="flex h-dvh flex-col">
      <header className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 md:grid md:grid-cols-[1fr_auto_1fr]">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            aria-label="Back to files"
            title="Back to files"
            className="rounded-lg p-1 text-mute hover:bg-line hover:text-paper"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </Link>
          <h1 className="font-bold">{title}</h1>
          <span className="border border-line px-2 py-0.5 text-xs text-mute">
            Read only
          </span>
        </div>

        <div
          role="group"
          aria-label="View"
          className="order-last mx-auto flex gap-1 rounded-lg border border-line bg-panel p-1 md:order-none"
        >
          {MODES.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => setMode(id)}
              aria-pressed={mode === id}
              className={`rounded-md px-4 py-1 text-sm ${mode === id ? "bg-paper text-ink" : "text-mute hover:text-paper"}`}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          onClick={duplicate}
          disabled={busy}
          className="ml-auto bg-pop px-4 py-2 text-sm font-medium text-ink hover:opacity-90 disabled:opacity-50 md:justify-self-end"
        >
          {busy ? "Duplicating…" : "Duplicate"}
        </button>
        {error && (
          <p role="alert" className="col-span-full w-full text-sm text-pop">
            {error}
          </p>
        )}
      </header>

      <main
        ref={main}
        style={{ "--split": `${split}%` } as React.CSSProperties}
        className="min-h-0 flex-1 overflow-y-auto md:flex md:overflow-hidden"
      >
        {showDoc && (
          <article
            className={`doc px-2 py-4 scrollbar-none md:overflow-y-auto ${mode === "both" ? "md:shrink-0 md:basis-(--split)" : "md:flex-1"}`}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        )}
        {mode === "both" && (
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize panels"
            aria-valuenow={Math.round(split)}
            aria-valuemin={20}
            aria-valuemax={80}
            tabIndex={0}
            className="relative hidden w-1.5 shrink-0 cursor-col-resize touch-none bg-line transition-colors after:absolute after:inset-y-0 after:-inset-x-2 after:z-10 hover:bg-pop focus-visible:bg-pop md:block"
            onPointerDown={(e) =>
              e.currentTarget.setPointerCapture(e.pointerId)
            }
            onPointerMove={(e) =>
              e.currentTarget.hasPointerCapture(e.pointerId) &&
              resize(e.clientX)
            }
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft") setSplit((v) => clamp(v - 2));
              if (e.key === "ArrowRight") setSplit((v) => clamp(v + 2));
            }}
          />
        )}
        {showDiagram && (
          <section
            className={`relative min-w-0 flex-1 ${mode === "both" ? "min-h-96 border-t border-line md:border-t-0" : "h-full"}`}
          >
            {name === "meeting-notes" ? (
              <KanbanBoard initial={cards} onChange={setCards} />
            ) : hasDiagram ? (
              <Viewer template={template} />
            ) : (
              <p className="p-6 text-center text-mute">
                This template has no diagram.
              </p>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
