"use client";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/store";
import { clearCanvas, setDiagram, setStatus } from "@/store/canvasSlice";
import { autoLayout } from "@/lib/layout";

export default function AiBar() {
  const dispatch = useDispatch();
  const doc = useSelector((s: RootState) => s.doc.text);
  const { status, error } = useSelector((s: RootState) => s.canvas);
  const [prompt, setPrompt] = useState("");

  async function generate(text: string) {
    dispatch(setStatus({ status: "loading" }));
    try {
      const res = await fetch("/api/diagram", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ prompt: text }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      dispatch(setDiagram({ nodes: autoLayout(data), edges: data.edges }));
    } catch (e) {
      dispatch(setStatus({ status: "error", error: (e as Error).message }));
    }
  }

  return (
    <div className="@container shrink-0 border-t border-line p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:p-3">
      {/* stacked when the panel is narrow, one row when there is room */}
      <div className="flex flex-col gap-2 @sm:flex-row">
        <input
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && prompt && generate(prompt)}
          placeholder="Describe a system to draw"
          aria-label="Diagram prompt"
          // 16px on touch screens stops iOS from zooming in on focus
          className="w-full min-w-0 rounded-lg border border-line bg-ink px-3 py-2 text-sm pointer-coarse:text-base @sm:flex-1"
        />
        <button
          disabled={!prompt || status === "loading"}
          onClick={() => generate(prompt)}
          className="shrink-0 rounded-lg bg-pop px-4 py-2 text-sm font-medium whitespace-nowrap text-ink disabled:opacity-40"
        >
          {status === "loading" ? "Drawing…" : "Generate diagram"}
        </button>
      </div>
      <div className="mt-1 flex flex-wrap items-center gap-x-4 text-xs text-mute">
        <button className="py-1 underline" onClick={() => generate(doc)}>
          Draw from my doc
        </button>
        <button
          className="py-1 underline"
          onClick={() => dispatch(clearCanvas())}
        >
          Clear canvas
        </button>
        {status === "error" && (
          <span role="alert" className="min-w-0 break-words text-pop">
            {error}
          </span>
        )}
      </div>
    </div>
  );
}
