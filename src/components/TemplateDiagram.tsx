import { ICONS, resolveIconId } from "@/lib/icons";
import type { Shape } from "@/lib/types";

// a picture of the shapes: no handlers, so nothing can be edited
export default function TemplateDiagram({
  shapes,
  id: marker,
}: {
  shapes: Shape[];
  id: string;
}) {
  return (
    <>
      <marker
        id={marker}
        viewBox="0 0 10 10"
        refX="9"
        refY="5"
        markerWidth="6"
        markerHeight="6"
        orient="auto"
      >
        <path d="M0 0L10 5L0 10z" fill="#9ca3af" />
      </marker>
      {shapes.map((s) => {
        if (s.kind === "arrow")
          return (
            <line
              key={s.id}
              x1={s.x}
              y1={s.y}
              x2={s.x + s.w}
              y2={s.y + s.h}
              stroke={s.color}
              strokeWidth="1.5"
              markerEnd={`url(#${marker})`}
            />
          );
                  if (s.kind === "rect")
                    return (
                      <rect
                        key={s.id}
                        x={s.x}
                        y={s.y}
                        width={s.w}
                        height={s.h}
                        rx="12"
                        fill={s.color}
                        fillOpacity={0.15}
                        stroke={s.color}
                        strokeOpacity={0.5}
                        strokeWidth="1.5"
                      />
                    );
        if (s.kind === "text")
          return (
            <text
              key={s.id}
              x={s.x}
              y={s.y + s.h}
              fontSize={s.h}
              fill={s.color}
            >
              {s.text}
            </text>
          );
        const id = resolveIconId(s.text ?? "");
        const solid = s.fill === "solid";
        const tile = solid || s.fill === "pastel";
        return (
          <g key={s.id}>
            <g
              transform={`translate(${s.x} ${s.y}) scale(${s.w / 24})`}
              fill="none"
              stroke={solid ? "#15161a" : s.color}
              strokeLinecap="round"
              strokeLinejoin="round"
              style={
                s.fill === "shadow"
                  ? {
                      filter: `drop-shadow(3px 3px 0 color-mix(in srgb, ${s.color} 40%, transparent))`,
                    }
                  : undefined
              }
            >
              {tile && (
                <rect
                  width="24"
                  height="24"
                  rx="5.5"
                  fill={s.color}
                  fillOpacity={solid ? 1 : 0.2}
                  stroke="none"
                />
              )}
              <g
                transform={tile ? "translate(3.6 3.6) scale(0.7)" : undefined}
                strokeWidth={tile ? 1.8 : 1.3}
              >
                {id && ICONS[id].paths.map((d) => <path key={d} d={d} />)}
              </g>
            </g>
            <text
              x={s.x + s.w / 2}
              y={s.y + s.h + 16}
              textAnchor="middle"
              fontSize="13"
              fill="currentColor"
            >
              {s.label}
            </text>
          </g>
        );
      })}
    </>
  );
}
