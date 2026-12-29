export type DNode = { id: string; label: string; x: number; y: number };
export type DEdge = { from: string; to: string };
export type RawDiagram = {
  type?: "system" | "userflow" | "api" | "lld";
  nodes: {
    id: string;
    label: string;
    about?: string;
    icon?: string;
    fields?: string[];
    methods?: string[];
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
  }[];
  edges: (DEdge & { label?: string })[];
};
export const NODE_W = 140,
  NODE_H = 48;
export type Tool =
  | "select"
  | "rect"
  | "ellipse"
  | "arrow"
  | "line"
  | "draw"
  | "text"
  | "icon";

export type Shape = {
  id: string;
  kind: Exclude<Tool, "select">;
  x: number;
  y: number;
  w: number;
  h: number;
  pts?: number[][];
  text?: string;
  color?: string;
  fill?: "pastel" | "solid" | "outline" | "shadow";
  size?: "s" | "m" | "l";
  label?: string;
  link?: string;
  font?: "rough" | "clean" | "mono";
  align?: "left" | "center" | "right";
  code?: boolean;
  flipX?: boolean;
  flipY?: boolean;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
};
