"use client";
import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { updateShape } from "@/store/canvasSlice";
import { Shape } from "@/lib/types";
import { DEFAULT_PAPER, PALETTE } from "@/lib/shapeStyle";
import { FontKey, FONTS, TEXT_SIZES } from "@/lib/textStyle";

type Pop = "color" | "size" | "font" | "link" | null;

const ALIGNS = [
  { id: "left", d: "M4 6h16M4 12h10M4 18h13" },
  { id: "center", d: "M4 6h16M7 12h10M6 18h12" },
  { id: "right", d: "M4 6h16M10 12h10M7 18h13" },
] as const;

const STYLES = [
  { key: "bold", label: "B", hotkey: "b", cls: "font-bold" },
  { key: "italic", label: "I", hotkey: "i", cls: "italic" },
  { key: "underline", label: "U", hotkey: "u", cls: "underline" },
] as const;

/** The bottom toolbar shown while a text is selected or being typed. */
export default function TextBar({ shape }: { shape: Shape }) {
  const dispatch = useDispatch();
  const [pop, setPop] = useState<Pop>(null);
  const root = useRef<HTMLDivElement>(null);
  const size = Math.round(shape.h || 16);
  const align = shape.align ?? "left";

  const patch = (p: Partial<Shape>) =>
    dispatch(updateShape({ id: shape.id, ...p }));
  const resize = (px: number) => patch({ h: Math.min(200, Math.max(8, px)) });
  const toggle = (next: Pop) => setPop(pop === next ? null : next);

  useEffect(() => setPop(null), [shape.id]);
  useEffect(() => {
    const close = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setPop(null);
    };
    document.addEventListener("pointerdown", close, true);
    return () => document.removeEventListener("pointerdown", close, true);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return;
      const s = STYLES.find((x) => x.hotkey === e.key.toLowerCase());
      const t = e.target as HTMLElement;
      // leave the doc editor and link input alone
      if (!s || t.isContentEditable || t.tagName === "INPUT") return;
      e.preventDefault();
      e.stopPropagation();
      patch({ [s.key]: !shape[s.key] });
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  });

  const btn =
    "flex h-8 min-w-8 items-center justify-center gap-1 rounded-md px-2 text-sm text-paper hover:bg-line";
  const sep = <span className="mx-0.5 h-5 w-px bg-line" aria-hidden />;
  const box =
    "absolute bottom-full mb-2 rounded-xl border border-line bg-panel p-2 shadow-lg";
  const anchor = "relative @max-2xl:static";

  return (
    <div
      ref={root}
      role="toolbar"
      aria-label="Text options"
      // keeps the cursor in the text while you click the buttons
      onMouseDown={(e) => {
        if ((e.target as Element).tagName !== "INPUT") e.preventDefault();
      }}
      className="relative flex items-center gap-1 rounded-lg border border-line bg-panel p-1 whitespace-nowrap"
    >
      <div className={anchor}>
        <button
          className={btn}
          aria-label="Text color"
          title="Text color"
          aria-expanded={pop === "color"}
          onClick={() => toggle("color")}
        >
          <span
            className="h-4 w-4 rounded-full border border-line"
            style={{ background: shape.color ?? DEFAULT_PAPER }}
          />
          ▾
        </button>
        {pop === "color" && (
          <div className={`${box} left-0 grid w-max grid-cols-6 gap-4 p-3!`}>
            {PALETTE.map((p) => (
              <button
                key={p.name}
                title={p.name}
                aria-label={p.name}
                onClick={() => patch({ color: p.value ?? undefined })}
                style={{ background: p.value ?? DEFAULT_PAPER }}
                className={`h-6 w-6 rounded-md border ${(shape.color ?? null) === p.value ? "border-paper ring-2 ring-pop" : "border-line"}`}
              />
            ))}
            {/* any other color */}
            {/* <label
              title="Custom color"
              className="h-6 w-6 cursor-pointer rounded-md bg-[conic-gradient(red,orange,yellow,green,blue,purple,red)]"
            >
              <input
                type="color"
                aria-label="Custom color"
                className="h-0 w-0 opacity-0"
                value={shape.color?.startsWith("#") ? shape.color : "#ffffff"}
                onChange={(e) => patch({ color: e.target.value })}
              />
            </label> */}
          </div>
        )}
      </div>
      {sep}
      <div className="flex overflow-hidden rounded-md border border-line">
        {[false, true].map((code) => (
          <button
            key={String(code)}
            aria-pressed={!!shape.code === code}
            onClick={() => patch({ code })}
            className={`h-7 px-2.5 text-sm ${!!shape.code === code ? "bg-line text-paper" : "text-mute"}`}
          >
            {code ? "Code" : "Text"}
          </button>
        ))}
      </div>
      <div className={anchor}>
        <button
          className={btn}
          aria-label="Font size"
          title="Font size"
          aria-expanded={pop === "size"}
          onClick={() => toggle("size")}
        >
          {size}px ▾
        </button>
        {pop === "size" && (
          <div className={`${box} left-0 w-40`}>
            <div className="mb-1 flex items-center justify-between border-b border-line pb-1">
              <button
                className={btn}
                aria-label="Decrease font size"
                onClick={() => resize(size - 2)}
              >
                −
              </button>
              <span className="text-sm text-paper">{size}px</span>
              <button
                className={btn}
                aria-label="Increase font size"
                onClick={() => resize(size + 2)}
              >
                +
              </button>
            </div>
            {TEXT_SIZES.map((t) => (
              <button
                key={t.name}
                onClick={() => resize(t.px)}
                className={`${btn} w-full justify-start! ${size === t.px ? "bg-line" : ""}`}
              >
                {t.name}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className={anchor}>
        <button
          className={btn}
          aria-label="Font and alignment"
          title="Font and alignment"
          aria-expanded={pop === "font"}
          onClick={() => toggle("font")}
        >
          T ▾
        </button>
        {pop === "font" && (
          <div className="absolute right-0 bottom-full mb-2 flex w-36 flex-col gap-2">
            {/* separate B I U rectangle */}
            <div className="flex justify-between rounded-xl border border-line bg-panel p-2 shadow-lg">
              {STYLES.map((s) => (
                <button
                  key={s.key}
                  aria-label={s.key}
                  aria-pressed={!!shape[s.key]}
                  onClick={() => patch({ [s.key]: !shape[s.key] })}
                  className={`${btn} ${s.cls} ${shape[s.key] ? "bg-line" : ""}`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {/* font and alignment */}
            <div className="rounded-xl border border-line bg-panel p-2 shadow-lg">
              {(Object.keys(FONTS) as FontKey[]).map((f) => (
                <button
                  key={f}
                  disabled={shape.code}
                  onClick={() => patch({ font: f })}
                  style={{ fontFamily: FONTS[f].family }}
                  className={`${btn} w-full justify-start! disabled:opacity-40 ${(shape.font ?? "clean") === f ? "bg-line" : ""}`}
                >
                  {FONTS[f].name}
                </button>
              ))}
              <div className="mt-1 flex justify-between border-t border-line pt-1">
                {ALIGNS.map((a) => (
                  <button
                    key={a.id}
                    aria-label={`Align ${a.id}`}
                    aria-pressed={align === a.id}
                    onClick={() => patch({ align: a.id })}
                    className={`${btn} ${align === a.id ? "bg-line" : ""}`}
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      aria-hidden
                    >
                      <path d={a.d} />
                    </svg>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
      {sep}
      <div className={anchor}>
        <button
          className={btn}
          aria-expanded={pop === "link"}
          onClick={() => toggle("link")}
        >
          Link{shape.link ? " •" : ""}
        </button>
        {pop === "link" && (
          <div className={`${box} right-0`}>
            <input
              autoFocus
              defaultValue={shape.link ?? ""}
              placeholder="https://example.com"
              aria-label="Link URL"
              className="h-8 w-56 max-w-[60cqw] rounded-md border border-line bg-transparent px-2 text-sm text-paper outline-none focus:border-pop"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  patch({ link: e.currentTarget.value.trim() || undefined });
                  setPop(null);
                }
                if (e.key === "Escape") setPop(null);
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
