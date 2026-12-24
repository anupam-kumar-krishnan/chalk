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
  "Review last week’s tasks",
  "Plan the next release",
  "Open questions",
];

export const html = `
<br/>
<h1>Weekly Sync</h1>
<p>Agenda for this meeting.</p>
${agenda.map((line) => `<pre><code>${line}</code></pre>`).join("")}
<h2>1. Decisions</h2>
<p>Record what was agreed and who owns it.</p>
<h2>2. Next steps</h2>
${table(
  ["Task", "Owner", "Due", "Status"],
  [
    ["", "", "", "To do"],
    ["", "", "", "To do"],
    ["", "", "", "To do"],
  ],
)}
<h2>3. Milestones</h2>
${table(
  ["Milestone", "Target date", "Status"],
  [
    ["Design approved", "", "On track"],
    ["Beta release", "", "At risk"],
    ["Public launch", "", "Not started"],
  ],
)}

<br />
`;
