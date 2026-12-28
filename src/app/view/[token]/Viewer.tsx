"use client";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import ImageExt from "@tiptap/extension-image";
import Table from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableHeader from "@tiptap/extension-table-header";
import TableCell from "@tiptap/extension-table-cell";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import { CodeBlock } from "@/components/CodeBlock";
import "@/components/code-highlight.css";
import { boxOf, ShapeView } from "@/components/Canvas";
import { NODE_H, NODE_W, Shape } from "@/lib/types";
import { DEFAULT_PAPER, PALETTE } from "@/lib/shapeStyle";
import { mention } from "@/lib/mention";

type Content = {
  html?: string;
  shapes?: Shape[];
  nodes?: { id: string; x: number; y: number; label: string }[];
  edges?: { from: string; to: string }[];
};

function Diagram({ shapes = [], nodes = [], edges = [] }: Content) {
  const boxes = [
    ...nodes.map((n) => ({ x: n.x, y: n.y, w: NODE_W, h: NODE_H })),
    ...shapes.map(boxOf),
  ];
  if (!boxes.length)
    return <p className="p-6 text-mute">This doc has no diagram.</p>;
  const x = Math.min(...boxes.map((b) => b.x)) - 40;
  const y = Math.min(...boxes.map((b) => b.y)) - 40;
  const w = Math.max(...boxes.map((b) => b.x + b.w)) + 40 - x;
  const h = Math.max(...boxes.map((b) => b.y + b.h)) + 40 - y;
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const marker = (id: string, fill: string) => (
    <marker
      key={id}
      id={id}
      viewBox="0 0 10 10"
      refX="9"
      refY="5"
      markerWidth="6"
      markerHeight="6"
      orient="auto"
    >
      <path d="M0 0L10 5L0 10z" fill={fill} />
    </marker>
  );

  return (
    <svg
      viewBox={`${x} ${y} ${w} ${h}`}
      className="h-full min-h-80 w-full"
      role="img"
      aria-label="Diagram"
    >
      <defs>
        {marker("arrow", "var(--color-mute)")}
        {PALETTE.map((p, i) => marker(`arrow-c${i}`, p.value ?? DEFAULT_PAPER))}
      </defs>
      {edges.map((e, i) => {
        const a = byId[e.from],
          c = byId[e.to];
        if (!a || !c) return null;
        const x1 = a.x + NODE_W,
          y1 = a.y + NODE_H / 2,
          y2 = c.y + NODE_H / 2,
          mx = (x1 + c.x) / 2;
        return (
          <path
            key={i}
            d={`M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${c.x} ${y2}`}
            fill="none"
            stroke="var(--color-mute)"
            strokeWidth="1.5"
            markerEnd="url(#arrow)"
          />
        );
      })}
      {nodes.map((n) => (
        <g key={n.id} transform={`translate(${n.x} ${n.y})`}>
          <rect
            width={NODE_W}
            height={NODE_H}
            rx="10"
            fill="var(--color-panel)"
            stroke="var(--color-line)"
            strokeWidth="1.5"
          />
          <text
            x={NODE_W / 2}
            y={NODE_H / 2 + 5}
            textAnchor="middle"
            fill="var(--color-paper)"
            fontSize="14"
          >
            {n.label}
          </text>
        </g>
      ))}
      {shapes.map((s) => (
        <ShapeView key={s.id} s={s} />
      ))}
    </svg>
  );
}

export default function Viewer({
  title,
  content,
}: {
  title: string;
  content: Content;
}) {
  // the editor's schema drops scripts and unknown HTML, so don't use innerHTML here
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ codeBlock: false }),
      CodeBlock,
      Underline,
      mention,
      Link.configure({ openOnClick: false }),
      ImageExt.configure({ allowBase64: true }),
      Table,
      TableRow,
      TableHeader,
      TableCell,
      TaskList,
      TaskItem.configure({ nested: true }),
    ],
    content: content.html ?? "",
    editable: false,
    immediatelyRender: false,
    editorProps: { attributes: { class: "doc" } },
  });

  return (
    <div className="flex min-h-dvh flex-col md:h-dvh">
      <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <h1 className="min-w-0 truncate font-bold">{title}</h1>
        <span className="shrink-0 text-sm text-mute">View only · Chalk</span>
      </header>
      <main className="grid min-h-0 flex-1 md:grid-cols-2">
        <section
          className="min-w-0 overflow-auto border-line py-4 md:border-r"
          onClickCapture={(e) => {
            // only let web and email links open
            const href = (e.target as Element)
              .closest("a")
              ?.getAttribute("href");
            if (href && !/^(https?:|mailto:)/i.test(href)) e.preventDefault();
          }}
        >
          <EditorContent editor={editor} />
        </section>
        <section className="min-h-0 min-w-0">
          <Diagram {...content} />
        </section>
      </main>
    </div>
  );
}
