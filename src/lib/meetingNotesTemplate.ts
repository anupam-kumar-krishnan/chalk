import type { Shape } from "@/lib/types";

// notes only: no diagram
export const shapes: Shape[] = [];
export const bounds = { x: 0, y: 0, w: 1, h: 1 };

export const title = "Weekly sync";

const row = (cells: string[], tag = "td") =>
  `<tr>${cells.map((c) => `<${tag}><p>${c}</p></${tag}>`).join("")}</tr>`;
const table = (head: string[], rows: string[][]) =>
  `<table><tbody>${row(head, "th")}${rows.map((r) => row(r)).join("")}</tbody></table>`;

const agenda = [
  "1. Sprint & Kanban review (10m) — Walk through In progress & Done cards",
  "2. Triage open bugs & feedback (10m) — Review bugs from last week",
  "3. Lock next release scope (10m) — Confirm owners before moving cards to To do",
];

export const html = `
<br/>
<h1>Weekly Sync</h1>
<p><strong>Date:</strong> Dec 30, 2026 • <strong>Goal:</strong> Unblock the Beta release and lock sprint scope.</p>
${agenda.map((line) => `<pre><code>${line}</code></pre>`).join("")}
<h2>1. Decisions</h2>
<ul>
  <li><p><strong>Beta scope locked:</strong> Deferring non-critical UI polish until after Beta.</p></li>
  <li><p><strong>Design sign-off:</strong> @priya to finalize feedback on reviewed designs by Thursday.</p></li>
</ul>
<h2>2. Next steps</h2>
${table(
  ["Task", "Owner", "Due", "Status"],
  [
    [
      "Triage and patch remaining P1 bugs from last week",
      "@alex",
      "Fri, Jan 2",
      "In progress",
    ],
    [
      "Finalize design revisions and share updated specs",
      "@priya",
      "Thu, Jan 1",
      "To do",
    ],
    [
      "Send calendar invite & pre-read agenda for next sync",
      "@sam",
      "Mon, Jan 5",
      "To do",
    ],
  ],
)}
<h2>3. Milestones</h2>
${table(
  ["Milestone", "Target date", "Status"],
  [
    ["Design approved", "Jan 2, 2027", "On track"],
    ["Beta release", "Jan 9, 2027", "At risk"],
    ["Public launch", "Jan 23, 2027", "Not started"],
  ],
)}

<br />
`;
