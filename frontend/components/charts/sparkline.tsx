import { cn } from "@/lib/cn";

type Tone = "accent" | "teal" | "pos" | "neg";

const strokeFor: Record<Tone, string> = {
  accent: "var(--c-accent)",
  teal: "var(--c-teal)",
  pos: "var(--c-pos)",
  neg: "var(--c-neg)",
};

/**
 * Compact price-path sparkline. Pure SVG, no dependency. Draws on mount via the
 * `.chart-draw` CSS rule; renders complete and static without JS / reduced motion.
 */
export function Sparkline({
  values,
  width = 120,
  height = 36,
  tone = "accent",
  fill = false,
  strokeWidth = 1.75,
  animate = true,
  className,
  ariaLabel,
}: {
  values: number[];
  width?: number;
  height?: number;
  tone?: Tone;
  fill?: boolean;
  strokeWidth?: number;
  animate?: boolean;
  className?: string;
  ariaLabel?: string;
}) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const pad = strokeWidth + 0.5;
  const innerW = width - pad * 2;
  const innerH = height - pad * 2;

  const pts = values.map((v, i) => {
    const x = pad + (i / (values.length - 1)) * innerW;
    const y = pad + (1 - (v - min) / range) * innerH;
    return [x, y] as const;
  });

  const line = pts
    .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`)
    .join(" ");

  let length = 0;
  for (let i = 1; i < pts.length; i++) {
    length += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  }

  const area = fill
    ? `${line} L${pts[pts.length - 1][0].toFixed(2)} ${(height - pad).toFixed(2)} L${pts[0][0].toFixed(2)} ${(height - pad).toFixed(2)} Z`
    : null;

  const stroke = strokeFor[tone];
  const trend = values[values.length - 1] >= values[0] ? "rising" : "falling";

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      role="img"
      aria-label={ariaLabel ?? `Price trend, ${trend}`}
      className={cn("overflow-visible", className)}
      preserveAspectRatio="none"
    >
      {area && (
        <path
          d={area}
          fill={`color-mix(in oklab, ${stroke} 14%, transparent)`}
          stroke="none"
        />
      )}
      <path
        d={line}
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={animate ? "chart-draw" : undefined}
        style={animate ? ({ "--draw-length": length } as React.CSSProperties) : undefined}
      />
    </svg>
  );
}
