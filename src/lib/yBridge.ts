import * as Y from "yjs";
import type { AppStore } from "@/store";
import { applyRemote } from "@/store/canvasSlice";
import { setTitle } from "@/store/docSlice";
import { DEdge, DNode, Shape } from "@/lib/types";

// z keeps the drawing order the same for everyone
type Entry<T> = { z: number; v: T };
const LOCAL = "redux";

/** equality that ignores key order */
export function same(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
  const x = a as Record<string, unknown>,
    y = b as Record<string, unknown>;
  return [...new Set([...Object.keys(x), ...Object.keys(y)])].every((k) =>
    same(x[k], y[k]),
  );
}

const maps = (ydoc: Y.Doc) => ({
  shapes: ydoc.getMap<Entry<Shape>>("shapes"),
  nodes: ydoc.getMap<Entry<DNode>>("nodes"),
  meta: ydoc.getMap<unknown>("meta"),
});

/** Fills an empty room from the saved file. */
export function seed(
  ydoc: Y.Doc,
  file: { title: string; shapes: Shape[]; nodes: DNode[]; edges: DEdge[] },
) {
  const y = maps(ydoc);
  ydoc.transact(() => {
    file.shapes.forEach((v, z) => y.shapes.set(v.id, { z, v }));
    file.nodes.forEach((v, z) => y.nodes.set(v.id, { z, v }));
    y.meta.set("edges", file.edges);
    y.meta.set("title", file.title);
    y.meta.set("savedTitle", file.title);
    y.meta.set("seeded", true);
  });
}

/** merges the room's items into the local list, keeping unchanged objects */
function merge<T extends { id: string }>(map: Y.Map<Entry<T>>, local: T[]) {
  const mine = new Map(local.map((i) => [i.id, i]));
  return [...map.entries()]
    .sort(([a, p], [b, q]) => p.z - q.z || a.localeCompare(b))
    .map(([id, { v }]) => {
      const old = mine.get(id);
      return old && same(old, v) ? old : v;
    });
}

/** writes only what changed locally, so two people don't overwrite each other */
function push<T extends { id: string }>(
  map: Y.Map<Entry<T>>,
  prev: T[],
  next: T[],
) {
  if (prev === next) return;
  const before = new Map(prev.map((i) => [i.id, i]));
  let top = Math.max(0, ...[...map.values()].map((e) => e.z));
  for (const item of next) {
    if (before.get(item.id) !== item)
      map.set(item.id, { z: map.get(item.id)?.z ?? ++top, v: item });
    before.delete(item.id);
  }
  for (const id of before.keys()) map.delete(id);
}

/** Keeps the Redux store and the shared document in step. Returns a cleanup. */
export function bind(ydoc: Y.Doc, store: AppStore) {
  const y = maps(ydoc);
  let prev = store.getState();
  let pulling = false;

  const pull = () => {
    const { canvas, doc } = store.getState();
    const shapes = merge(y.shapes, canvas.shapes);
    const nodes = merge(y.nodes, canvas.nodes);
    const edges = (y.meta.get("edges") as DEdge[] | undefined) ?? [];
    const title = (y.meta.get("title") as string | undefined) ?? "";
    pulling = true;
    store.dispatch(
      applyRemote({
        shapes,
        nodes,
        edges: same(edges, canvas.edges) ? canvas.edges : edges,
      }),
    );
    if (title !== doc.title) store.dispatch(setTitle(title));
    pulling = false;
    prev = store.getState();
  };

  const onRemote = (_: unknown, tx: Y.Transaction) => {
    if (tx.origin !== LOCAL) pull();
  };

  pull();
  Object.values(y).forEach((m) => m.observe(onRemote));

  const unsubscribe = store.subscribe(() => {
    if (pulling) return;
    const before = prev;
    const now = (prev = store.getState());
    ydoc.transact(() => {
      push(y.shapes, before.canvas.shapes, now.canvas.shapes);
      push(y.nodes, before.canvas.nodes, now.canvas.nodes);
      if (before.canvas.edges !== now.canvas.edges)
        y.meta.set("edges", now.canvas.edges);
      if (before.doc.title !== now.doc.title)
        y.meta.set("title", now.doc.title);
    }, LOCAL);
  });

  return () => {
    unsubscribe();
    Object.values(y).forEach((m) => m.unobserve(onRemote));
  };
}
