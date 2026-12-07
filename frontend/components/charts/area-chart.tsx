import { cn } from "@/lib/cn";

type Tone = "accent" | "teal" | "pos" | "neg";

const strokeFor: Record<Tone, string> = {
  accent: "var(--c-accent)",
  teal: "var(--c-teal)",
  pos: "var(--c-pos)",
  neg: "var(--c-neg)",
};

/**
 * Larger area chart with a gradient fill and faint baseline grid. Pure SVG.
 * `id` must be unique on the page (used for the gradient def). Line draws on
 * mount via `.chart-draw`; renders complete and static without JS.
 */
export function AreaChart({
  id,
  values,
  width = 560,
  height = 180,
  tone = "accent",
  gridLines = 3,
  animate = true,
  className,
  ariaLabel,
}: {
  id: string;
  values: number[];
  width?: number;
  height?: number;
  tone?: Tone;
  gridLines?: number;
  animate?: boolean;
  className?: string;
  ariaLabel?: string;
}) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const padX = 2;
  const padY = 10;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const pts = values.map((v, i) => {
    const x = padX + (i / (values.length - 1)) * innerW;
    const y = padY + (1 - (v - min) / range) * innerH;
    return [x, y] as const;
  });

  const line = pts
    .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`)
    .join(" ");
  const area = `${line} L${pts[pts.length - 1][0].toFixed(2)} ${height - padY} L${pts[0][0].toFixed(2)} ${height - padY} Z`;

  let length = 0;
  for (let i = 1; i < pts.length; i++) {
    length += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  }

  const stroke = strokeFor[tone];
  const trend = values[values.length - 1] >= values[0] ? "rising" : "falling";
  const rows = Array.from({ length: gridLines }, (_, i) => padY + ((i + 1) / (gridLines + 1)) * innerH);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={ariaLabel ?? `Price history, ${trend}`}
      className={cn("h-auto w-full", className)}
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.28" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      {rows.map((y, i) => (
        <line
          key={i}
          x1={padX}
          x2={width - padX}
          y1={y}
          y2={y}
          stroke="var(--c-line)"
          strokeWidth="1"
          strokeDasharray="2 4"
        />
      ))}
      <path d={area} fill={`url(#${id}-fill)`} stroke="none" />
      <path
        d={line}
        fill="none"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={animate ? "chart-draw" : undefined}
        style={animate ? ({ "--draw-length": length } as React.CSSProperties) : undefined}
      />
    </svg>
  );
}
