"use client";
import { CSSProperties } from "react";
import { useOthers } from "@liveblocks/react";
import { Pane } from "@/lib/collab";

/** Other people's mouse pointers in one pane. `place` turns shared coordinates into CSS ones. */
export default function Cursors({
  pane,
  place,
}: {
  pane: Pane;
  place: (x: number, y: number) => CSSProperties;
}) {
  const others = useOthers();
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
    >
      {others.map(({ connectionId, presence, info }) => {
        const c = presence.cursor;
        if (c?.pane !== pane) return null;
        return (
          <div key={connectionId} className="absolute" style={place(c.x, c.y)}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill={info.color}>
              <path d="M1 1l5 14 2.2-6L14 7z" />
            </svg>
            <span
              className="ml-3 rounded-md px-1.5 py-0.5 text-xs font-medium whitespace-nowrap text-ink"
              style={{ background: info.color }}
            >
              {info.name}
            </span>
          </div>
        );
      })}
    </div>
  );
}
