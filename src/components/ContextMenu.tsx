"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

export type MenuItem = {
  label: string;
  hint: string;
  icon: string; // SVG path, 24x24
  run: () => void;
  disabled?: boolean;
};

export default function ContextMenu({
  x,
  y,
  groups,
  onClose,
}: {
  x: number; // relative to the canvas container
  y: number;
  groups: MenuItem[][];
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ left: x, top: y });

  // keep the menu inside the canvas
  useLayoutEffect(() => {
    const el = ref.current!;
    const box = el.offsetParent as HTMLElement;
    setPos({
      left: Math.max(4, Math.min(x, box.clientWidth - el.offsetWidth - 4)),
      top: Math.max(4, Math.min(y, box.clientHeight - el.offsetHeight - 4)),
    });
    el.focus();
  }, [x, y]);

  useEffect(() => {
    const outside = (e: Event) => {
      if (!ref.current?.contains(e.target as Node)) onClose();
    };
    window.addEventListener("pointerdown", outside, true);
    window.addEventListener("wheel", outside, true);
    window.addEventListener("blur", onClose);
    return () => {
      window.removeEventListener("pointerdown", outside, true);
      window.removeEventListener("wheel", outside, true);
      window.removeEventListener("blur", onClose);
    };
  }, [onClose]);

  return (
    <div
      ref={ref}
      role="menu"
      tabIndex={-1}
      style={pos}
      className="absolute z-20 max-h-[calc(100%-8px)] w-64 overflow-y-auto rounded-lg border border-line bg-panel p-1 shadow-lg outline-none"
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          onClose();
        }
      }}
    >
      {groups.map((items, i) => (
        <div key={i} className={i ? "mt-1 border-t border-line pt-1" : ""}>
          {items.map((it) => (
            <button
              key={it.label}
              role="menuitem"
              disabled={it.disabled}
              className="flex w-full items-center gap-3 rounded-md px-3 py-1.5 text-left text-sm hover:bg-line disabled:opacity-40 disabled:hover:bg-transparent pointer-coarse:py-2.5"
              onClick={() => {
                it.run();
                onClose();
              }}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <path d={it.icon} />
              </svg>
              <span className="flex-1">{it.label}</span>
              <span className="text-xs text-mute pointer-coarse:hidden">
                {it.hint}
              </span>
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
