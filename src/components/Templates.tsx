"use client";
import { useState } from "react";
import TemplateDiagram from "@/components/TemplateDiagram";
import * as userFlow from "@/lib/userFlowTemplate";

const icons = {
  screen: "M-8-7H8V4H-8zM0 4v4M-4 8h8",
  code: "M-4-5-9 0l5 5M4-5l5 5-5 5M2-7-2 7",
  box: "M0-8 8-4v8L0 8-8 4v-8zM-8-4 0 0l8-4M0 0v8",
  card: "M-9-6H9V6H-9zM-9-2H9M-5 3h4",
  phone: "M-5-8H5V8H-5zM-1 5h2",
  db: "M-7-5a7 3 0 1 0 14 0a7 3 0 1 0-14 0v10c0 4 14 4 14 0V-5M-7 0c0 4 14 4 14 0",
  user: "M-3-4a3 3 0 1 0 6 0a3 3 0 1 0-6 0M-7 8c0-9 14-9 14 0",
  mail: "M-8-6H8V6H-8zM-8-5 0 1l8-6",
  check: "M-7 0l5 5 9-10",
};

const blue = "#60a5fa",
  yellow = "#facc15",
  gray = "#9ca3af",
  red = "#f87171",
  green = "#4ade80",
  pink = "#FF4D6D";

type Node = [
  x: number,
  y: number,
  color: string,
  icon: keyof typeof icons,
  label: string,
];

// boxed: coloured tile behind the icon
function Nodes({ list, boxed = true }: { list: Node[]; boxed?: boolean }) {
  return list.map(([x, y, color, icon, label]) => (
    <g key={label} transform={`translate(${x} ${y})`}>
      {boxed && (
        <rect
          x="-14"
          y="-14"
          width="28"
          height="28"
          rx="6"
          fill={color}
          opacity="0.2"
        />
      )}
      <path d={icons[icon]} fill="none" stroke={color} strokeWidth="1.5" />
      <text
        y={boxed ? 23 : 17}
        textAnchor="middle"
        fontSize="8"
        fill="currentColor"
      >
        {label}
      </text>
    </g>
  ));
}

function Arrows({ id, d }: { id: string; d: string[] }) {
  return (
    <>
      <marker
        id={id}
        viewBox="0 0 6 6"
        refX="5"
        refY="3"
        markerWidth="5"
        markerHeight="5"
        orient="auto"
      >
        <path d="M0 0 6 3 0 6z" fill="#e5e7eb" />
      </marker>
      {d.map((line) => (
        <path
          key={line}
          d={line}
          stroke="#e5e7eb"
          strokeWidth="1"
          markerEnd={`url(#${id})`}
        />
      ))}
    </>
  );
}

const services = [40, 100, 160, 220, 280];

const systemArt = (
  <>
    <Arrows
      id="sys-arrow"
      d={[
        "M160 47V54",
        ...services.map((x) => `M160 96L${x} 107`),
        ...services.map((x) => `M${x} 148V156`),
      ]}
    />
    <Nodes
      list={[
        [160, 22, blue, "screen", "Client"],
        [160, 71, yellow, "code", "API Gateway"],
        [40, 122, gray, "box", "Cart"],
        [100, 122, red, "box", "Checkout"],
        [160, 122, blue, "card", "Payment"],
        [220, 122, green, "phone", "Inventory"],
        [280, 122, yellow, "db", "Orders"],
      ]}
    />
    <Nodes
      boxed={false}
      list={[
        [40, 164, gray, "db", "Cart DB"],
        [100, 164, red, "db", "Checkout DB"],
        [160, 164, blue, "card", "Gateway"],
        [220, 164, green, "db", "Stock DB"],
        [280, 164, yellow, "db", "Order DB"],
      ]}
    />
  </>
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
    art: systemArt,
  },
  {
    name: "User flow",
    about: "Plan each step a user takes, from start to finish.",
    art: (
      <svg x="10" y="10" width="300" height="170" viewBox="-50 -20 690 450">
        <TemplateDiagram shapes={userFlow.shapes} id="tpl-card" />
      </svg>
    ),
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
