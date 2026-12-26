import { Shape } from "@/lib/types";

type Box = { x: number; y: number; w: number; h: number };
type BoxOf = (s: Shape) => Box;
export type Order = "backward" | "forward" | "back" | "front";

const overlaps = (a: Box, b: Box) =>
  a.x <= b.x + b.w && a.x + a.w >= b.x && a.y <= b.y + b.h && a.y + a.h >= b.y;

// Array order is z-order: the last shape is drawn on top.
export function reorder(
  shapes: Shape[],
  ids: string[],
  how: Order,
  boxOf: BoxOf,
): Shape[] {
  const sel = shapes.filter((s) => ids.includes(s.id));
  const rest = shapes.filter((s) => !ids.includes(s.id));
  if (!sel.length) return shapes;
  if (how === "back") return [...sel, ...rest];
  if (how === "front") return [...rest, ...sel];

  // forward / backward: jump past the next shape that actually overlaps,
  // so every click makes a visible difference
  const hits = (s: Shape) =>
    !ids.includes(s.id) && sel.some((m) => overlaps(boxOf(m), boxOf(s)));
  const forward = how === "forward";
  const list = forward ? shapes : [...shapes].reverse();
  let edge = 0;
  list.forEach((s, i) => {
    if (ids.includes(s.id)) edge = i;
  });
  const target = list.slice(edge + 1).find(hits);
  if (!target) return shapes;
  const at = rest.indexOf(target) + (forward ? 1 : 0);
  return [...rest.slice(0, at), ...sel, ...rest.slice(at)];
}

// Mirror the selection around the centre of its bounding box.
export function flip(
  shapes: Shape[],
  ids: string[],
  axis: "x" | "y",
  boxOf: BoxOf,
): Shape[] {
  const boxes = shapes.filter((s) => ids.includes(s.id)).map(boxOf);
  if (!boxes.length) return shapes;
  const H = axis === "x";
  const lo = Math.min(...boxes.map((b) => (H ? b.x : b.y)));
  const hi = Math.max(...boxes.map((b) => (H ? b.x + b.w : b.y + b.h)));
  const sum = lo + hi; // a point p mirrors to sum - p

  return shapes.map((s) => {
    if (!ids.includes(s.id)) return s;

    if (s.kind === "line" || s.kind === "arrow")
      return H
        ? { ...s, x: sum - s.x, w: -s.w }
        : { ...s, y: sum - s.y, h: -s.h };

    const q = boxOf(s);
    const shift = sum - (H ? 2 * q.x + q.w : 2 * q.y + q.h);
    const moved = H ? { ...s, x: s.x + shift } : { ...s, y: s.y + shift };

    if (s.kind === "icon")
      return H ? { ...moved, flipX: !s.flipX } : { ...moved, flipY: !s.flipY };

    if (s.kind === "draw" && s.pts)
      return {
        ...moved,
        pts: s.pts.map(
          ([px, py]) =>
            (H
              ? [sum - s.x - px - moved.x, py]
              : [px, sum - s.y - py - moved.y]) as [number, number],
        ),
      };

    return moved; // rect, ellipse, text: only the position mirrors
  });
}
