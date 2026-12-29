"use client";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/store";
import { clearCanvas } from "@/store/canvasSlice";
import {
  cancelGeneration,
  generateDiagram,
  retryGeneration,
} from "@/lib/generate";

// mounted only while loading, so the timer starts at zero each time
function Progress({ onCancel }: { onCancel: () => void }) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  // based on time only: the API doesn't report real progress
  const label =
    seconds < 3
      ? "Reading your input…"
      : seconds < 12
        ? "Drawing your diagram…"
        : "Still drawing, this one is taking longer…";

  return (
    <div className="mb-2">
      <div className="flex items-center justify-between gap-3 text-xs text-mute">
        <span role="status">{label}</span>
        <span className="flex items-center gap-3">
          <span className="tabular-nums">{seconds}s</span>
          <button type="button" onClick={onCancel} className="py-1 underline">
            Cancel
          </button>
        </span>
      </div>
      <style>{`@keyframes ai-slide{from{transform:translateX(-100%)}to{transform:translateX(300%)}}`}</style>
      <div aria-hidden className="h-1 overflow-hidden rounded-full bg-line">
        <div className="h-full w-1/3 animate-[ai-slide_1.4s_ease-in-out_infinite] rounded-full bg-pop motion-reduce:w-full motion-reduce:animate-none" />
      </div>
    </div>
  );
}

export default function AiBar() {
  const dispatch = useDispatch();
  const doc = useSelector((s: RootState) => s.doc.text);
  const { status, error } = useSelector((s: RootState) => s.canvas);
  const [prompt, setPrompt] = useState("");
  const loading = status === "loading";

  const generate = (text: string) => {
    if (!loading && text.trim()) generateDiagram(dispatch, text);
  };

  return (
    <div className="@container shrink-0 border-t border-line p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:p-3">
      {loading && <Progress onCancel={() => cancelGeneration(dispatch)} />}

      {/* stacked when the panel is narrow, one row when there is room */}
      <div className="flex flex-col gap-2 @sm:flex-row">
        <input
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && generate(prompt)}
          placeholder="Describe a system to draw"
          aria-label="Diagram prompt"
          // 16px on touch screens stops iOS from zooming in on focus
          className="w-full min-w-0 rounded-lg border border-line bg-ink px-3 py-2 text-sm pointer-coarse:text-base @sm:flex-1"
        />
        <button
          disabled={!prompt.trim() || loading}
          onClick={() => generate(prompt)}
          className="shrink-0 rounded-lg bg-pop px-4 py-2 text-sm font-medium whitespace-nowrap text-ink disabled:opacity-40"
        >
          {loading ? "Drawing…" : "Generate diagram"}
        </button>
      </div>
      <div className="mt-1 flex flex-wrap items-center gap-x-4 text-xs text-mute">
        <button
          className="py-1 underline disabled:opacity-40"
          disabled={loading || !doc.trim()}
          onClick={() => generate(doc)}
        >
          Draw from my doc
        </button>
        <button
          className="py-1 underline disabled:opacity-40"
          disabled={loading}
          onClick={() => dispatch(clearCanvas())}
        >
          Clear canvas
        </button>
        {status === "error" && (
          <>
            <span role="alert" className="min-w-0 wrap-break-word text-pop">
              {error}
            </span>
            <button
              type="button"
              className="py-1 text-pop underline"
              onClick={() => retryGeneration(dispatch)}
            >
              Retry
            </button>
          </>
        )}
      </div>
    </div>
  );
}
