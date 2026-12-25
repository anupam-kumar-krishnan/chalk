"use client";
import { useState } from "react";
import TemplateDiagram from "@/components/TemplateDiagram";
import * as systemDesign from "@/lib/systemDesignTemplate";
import * as userFlow from "@/lib/userFlowTemplate";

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

  const use = async (name: string) => {
    // opens the read-only page; a file is only made when you duplicate it
    if (name in routes) {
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
      <div className="flex snap-x gap-4 overflow-x-auto pb-2 lg:grid lg:grid-cols-3">
        {templates.map((t) => (
          <button
            key={t.name}
            onClick={() => use(t.name)}
            disabled={!(t.name in routes) && (disabled || busy)}
            className="w-72 shrink-0 snap-start overflow-hidden lg:w-auto rounded-lg border border-line text-left hover:border-pop disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:border-line"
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
              <span className="block font-medium">{t.name}</span>
              <span className="block text-sm text-mute">{t.about}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
