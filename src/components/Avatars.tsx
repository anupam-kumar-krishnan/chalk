"use client";
import { useOthers, useSelf } from "@liveblocks/react";

const MAX = 3;

export default function Avatars() {
  const self = useSelf();
  const others = useOthers();

  // one avatar per person, even with several tabs open
  const users = new Map(
    [...(self ? [self] : []), ...others].map((u) => [
      u.id ?? u.connectionId,
      u,
    ]),
  );
  const list = [...users.values()];

  return (
    <div className="flex -space-x-2">
      {list.slice(0, MAX).map((u) => {
        const info = u.info as { name?: string; color?: string } | undefined;
        const name = info?.name || "Guest";
        return (
          <span
            key={u.connectionId}
            tabIndex={0}
            aria-label={name}
            className="group relative rounded-full hover:z-10 focus:z-10"
          >
            <span
              style={{ backgroundColor: info?.color ?? "#FF4D6D" }}
              className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-ink text-sm font-semibold text-black"
            >
              {name[0].toUpperCase()}
            </span>

            {/* tooltip */}
            <span
              aria-hidden
              className="pointer-events-none invisible absolute top-full left-1/2 mt-2.5 -translate-x-1/2 whitespace-nowrap rounded-md bg-black text-white border border-line px-2.5 py-1 text-xs font-medium  opacity-0 shadow-lg transition-opacity group-hover:visible group-hover:opacity-100 group-focus:visible group-focus:opacity-100"
            >
              {/* arrow */}
              <span className="absolute -top-1.25 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 border-t border-l border-line bg-black" />
              {name}
            </span>
          </span>
        );
      })}
      {list.length > MAX && (
        <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-ink bg-panel text-xs text-paper">
          +{list.length - MAX}
        </span>
      )}
    </div>
  );
}
