import { RawDiagram, Shape } from "./types";
import { newId } from "./shapes";

const GRAY = "#9ca3af";
const BLUE = "#60a5fa",
  YELLOW = "#facc15",
  VIOLET = "#a78bfa",
  PINK = "#FF4D6D",
  GREEN = "#4ade80";

// the same colour for the same kind of thing, like the templates
const COLORS: Record<string, string> = {
  desktop: BLUE,
  mobile: BLUE,
  user: BLUE,
  globe: BLUE,
  cloud: BLUE,
  gateway: YELLOW,
  api: YELLOW,
  queue: YELLOW,
  firewall: YELLOW,
  settings: VIOLET,
  lock: VIOLET,
  ai: VIOLET,
  scheduler: VIOLET,
  database: GREEN,
  cache: GREEN,
  storage: GREEN,
};

const clip = (s: unknown, max: number) => {
  const t = typeof s === "string" ? s.trim() : "";
  return t.length > max ? `${t.slice(0, max - 1)}…` : t;
};

/** Which row each node goes in: one below its deepest parent. Loops are ignored. */
function rows({ nodes, edges }: RawDiagram) {
  const next = new Map(nodes.map((n) => [n.id, [] as string[]]));
  edges.forEach((e) => next.has(e.to) && next.get(e.from)?.push(e.to));
  const seen = new Set<string>(),
    open = new Set<string>(),
    order: string[] = [],
    forward: [string, string][] = [];
  const visit = (id: string) => {
    seen.add(id);
    open.add(id);
    for (const to of next.get(id)!) {
      if (open.has(to)) continue; // this arrow closes a loop
      forward.push([id, to]);
      if (!seen.has(to)) visit(to);
    }
    open.delete(id);
    order.unshift(id);
  };
  nodes.forEach((n) => !seen.has(n.id) && visit(n.id));
  const row = new Map(nodes.map((n) => [n.id, 0]));
  order.forEach((id) =>
    forward.forEach(([a, b]) => {
      if (a === id) row.set(b, Math.max(row.get(b)!, row.get(a)! + 1));
    }),
  );
  return row;
}

type Node = RawDiagram["nodes"][number];
type Box = { x: number; y: number; w: number; h: number };

const lines = (n: Node, key: "fields" | "methods", max: number) =>
  (Array.isArray(n[key]) ? n[key]! : []).slice(0, max).map((t) => clip(t, 36));

/** How big each node is in the chosen style. */
function size(n: Node, type: RawDiagram["type"]) {
  if (type === "api") return { w: 300, h: 80 };
  if (type !== "lld") return { w: 64, h: 64 }; // icon with a caption under it
  const parts = [lines(n, "fields", 5), lines(n, "methods", 4)];
  const longest = Math.max(0, ...parts.flat().map((t) => t.length));
  return {
    w: Math.max(210, Math.round(longest * 7) + 24),
    h: 56 + parts.reduce((h, p) => h + (p.length ? p.length * 20 + 12 : 0), 0),
  };
}

/** Puts every node somewhere, in the way that template is laid out. */
function place(d: RawDiagram, left: number, top: number) {
  const at = new Map<string, Box>();
  if (d.type === "userflow") {
    // left to right, then back again on the next row
    d.nodes.forEach((n, i) => {
      const r = Math.floor(i / 4),
        c = r % 2 ? 3 - (i % 4) : i % 4;
      at.set(n.id, { x: left + c * 230, y: top + r * 180, w: 64, h: 64 });
    });
    return at;
  }
  // parents sit above their children, so "is a" arrows count backwards
  const row = rows({
    nodes: d.nodes,
    edges: d.edges.map((e) =>
      d.type === "lld" && e.label === "is a" ? { from: e.to, to: e.from } : e,
    ),
  });
  const groups: Node[][] = [];
  d.nodes.forEach((n) => (groups[row.get(n.id)!] ??= []).push(n));
  const sideways = d.type !== "api" && d.type !== "lld"; // system design
  const gap = sideways ? 90 : 70;
  const span = (g: Node[]) =>
    g.reduce((t, n) => t + size(n, d.type)[sideways ? "h" : "w"] + gap, -gap);
  const widest = Math.max(0, ...groups.map(span));
  let level = sideways ? left : top;
  groups.forEach((g) => {
    let along = (sideways ? top : left) + (widest - span(g)) / 2;
    g.forEach((n) => {
      const s = size(n, d.type);
      at.set(
        n.id,
        sideways ? { x: level, y: along, ...s } : { x: along, y: level, ...s },
      );
      along += (sideways ? s.h : s.w) + gap;
    });
    level += sideways ? 230 : Math.max(...g.map((n) => size(n, d.type).h)) + 90;
  });
  return at;
}

/** Draws an AI diagram in the style of a template, starting at (left, top). */
export function diagramShapes(d: RawDiagram, left = 40, top = 40): Shape[] {
  const run = `ai-${newId()}`; // new ids every time, so shared editing stays correct
  const at = place(d, left, top);
  const out: Shape[] = [];
  const text = (
    id: string,
    value: string,
    x: number,
    y: number,
    h: number,
    color: string,
  ) => out.push({ id, kind: "text", text: value, x, y, w: 0, h, color });

  d.nodes.forEach((n) => {
    const { x, y, w, h } = at.get(n.id)!;
    const icon = n.icon || "file";
    const color = COLORS[icon] ?? PINK;
    const id = `${run}-${n.id}`;
    const badge = (bx: number, by: number, side: number, label?: string) =>
      out.push({
        id: `${id}-icon`,
        kind: "icon",
        text: icon,
        label,
        x: bx,
        y: by,
        w: side,
        h: side,
        color,
        fill: "pastel",
      });

    if (d.type !== "api" && d.type !== "lld") {
      badge(x, y, 64, clip(n.label, 22));
      return;
    }
    out.push({ id, kind: "rect", x, y, w, h, color, fill: "pastel" });
    if (d.type === "api") {
      const about = clip(n.about, 32);
      badge(x + 16, y + 16, 48);
      text(
        `${id}-title`,
        clip(n.label, 22),
        x + 80,
        y + (about ? 16 : 28),
        18,
        color,
      );
      if (about) text(`${id}-about`, about, x + 80, y + 46, 13, GRAY);
      return;
    }
    badge(x + 12, y + 10, 36);
    text(`${id}-title`, clip(n.label, 22), x + 60, y + 19, 16, color);
    let from = y + 56;
    [lines(n, "fields", 5), lines(n, "methods", 4)].forEach((part, i) => {
      if (!part.length) return;
      // a very thin box draws the divider
      out.push({
        id: `${id}-line${i}`,
        kind: "rect",
        x,
        y: from,
        w,
        h: 1,
        color,
        fill: "pastel",
      });
      part.forEach((t, k) =>
        text(`${id}-${i}-${k}`, t, x + 12, from + 9 + k * 20, 12, "#d5d8de"),
      );
      from += part.length * 20 + 12;
    });
  });

  d.edges.forEach((e, i) => {
    const a = at.get(e.from),
      b = at.get(e.to);
    if (!a || !b || e.from === e.to) return;
    const icons = d.type !== "api" && d.type !== "lld";
    const dx = b.x + b.w / 2 - (a.x + a.w / 2),
      dy = b.y + b.h / 2 - (a.y + a.h / 2);
    // how far along the line each box ends; icons also keep clear of captions
    const exit = (box: Box, below: boolean) =>
      Math.min(
        (box.w / 2 + 8) / Math.abs(dx || 1e-6),
        (box.h / 2 + (icons && below ? 24 : 4)) / Math.abs(dy || 1e-6),
      );
    const t0 = exit(a, dy > 0),
      t1 = exit(b, dy < 0);
    const length = Math.hypot(dx, dy) || 1;
    // two-way arrows sit side by side
    const side = d.edges.some((o) => o.from === e.to && o.to === e.from)
      ? 12
      : 0;
    const x = a.x + a.w / 2 + dx * t0 - (dy / length) * side,
      y = a.y + a.h / 2 + dy * t0 + (dx / length) * side;
    const w = dx * (1 - t0 - t1),
      h = dy * (1 - t0 - t1);
    out.push({ id: `${run}-a${i}`, kind: "arrow", x, y, w, h, color: GRAY });
    const label = clip(e.label, 18);
    if (label)
      text(
        `${run}-l${i}`,
        label,
        x + w / 2 + 8,
        y + h / 2 - (Math.abs(h) > 20 ? 8 : 20),
        13,
        GRAY,
      );
  });
  return out;
}
