// How text shapes are measured and drawn, shared by the canvas and its editor.
import { Shape } from "@/lib/types";

export type FontKey = "rough" | "clean" | "mono";

export const FONTS: Record<
  FontKey,
  { name: string; family: string; width: number }
> = {
  rough: { name: "Rough", family: "'Patrick Hand', cursive", width: 0.5 },
  clean: { name: "Clean", family: "var(--font-sans)", width: 0.55 },
  mono: { name: "Mono", family: "var(--font-mono)", width: 0.61 },
};

export const LINE = 1.3; // line height, as a multiple of the font size
export const TEXT_SIZES = [
  { name: "Small", px: 16 },
  { name: "Medium", px: 24 },
  { name: "Large", px: 40 },
  { name: "X-Large", px: 64 },
];

/** Font, lines and box of a text shape. Its font size is stored in `h`. */
export function textLayout(s: Shape) {
  const fs = s.h || 16;
  const font = FONTS[s.code ? "mono" : (s.font ?? "clean")];
  const lines = (s.text ?? "").split("\n");
  const longest = Math.max(...lines.map((l) => l.length));
  const pad = s.code ? fs * 0.5 : 0;
  return {
    fs,
    font,
    lines,
    pad,
    x: s.x,
    y: s.y,
    w:
      Math.max(fs * 2, longest * fs * font.width * (s.bold ? 1.08 : 1)) +
      pad * 2,
    h: lines.length * fs * LINE + pad * 2,
  };
}

// undefined keeps your current default styling
export const textDecor = (s: Shape) => ({
  fontWeight: s.bold ? 700 : undefined,
  fontStyle: s.italic ? "italic" : undefined,
  textDecoration: s.underline ? "underline" : undefined,
});
