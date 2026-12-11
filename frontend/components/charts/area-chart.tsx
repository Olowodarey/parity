"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { formatUsd } from "@/lib/format";

type Tone = "accent" | "teal" | "pos" | "neg";

const strokeFor: Record<Tone, string> = {
  accent: "var(--c-accent)",
  teal: "var(--c-teal)",
  pos: "var(--c-pos)",
  neg: "var(--c-neg)",
};

function formatDay(tSec: number): string {
  return new Date(tSec * 1000).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const clamp = (n: number, lo: number, hi: number) => Math.min(Math.max(n, lo), hi);

/**
 * Larger area chart with a gradient fill and faint baseline grid. Pure SVG, with
 * an optional TradingView-style crosshair: hover shows a vertical guide, a dot on
 * the line, and a tooltip with the price (and date when `points` are supplied).
 * `id` must be unique on the page (gradient def). Renders complete and static
 * without JS; the crosshair is a progressive mouse enhancement.
 */
export function AreaChart({
  id,
  values,
  points,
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
  /** optional timestamps (unix seconds) aligned with `values`, for date labels */
  points?: { t: number; close: number }[];
  width?: number;
  height?: number;
  tone?: Tone;
  gridLines?: number;
  animate?: boolean;
  className?: string;
  ariaLabel?: string;
}) {
  const [hover, setHover] = useState<number | null>(null);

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

  function onMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width === 0) return;
    const frac = clamp((e.clientX - rect.left) / rect.width, 0, 1);
    setHover(Math.round(frac * (values.length - 1)));
  }

  const hx = hover != null ? (pts[hover][0] / width) * 100 : 0;
  const hy = hover != null ? (pts[hover][1] / height) * 100 : 0;

  return (
    <div
      className="relative"
      onMouseMove={onMove}
      onMouseLeave={() => setHover(null)}
    >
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
        {hover != null && (
          <line
            x1={pts[hover][0]}
            x2={pts[hover][0]}
            y1={padY}
            y2={height - padY}
            stroke="var(--c-line-strong)"
            strokeWidth="1"
          />
        )}
      </svg>

      {/* Crosshair dot + tooltip (HTML overlay, round regardless of SVG stretch) */}
      {hover != null && (
        <>
          <span
            aria-hidden
            className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-base"
            style={{ left: `${hx}%`, top: `${hy}%`, borderColor: stroke }}
          />
          <div
            role="status"
            className="pointer-events-none absolute top-0 -translate-x-1/2 rounded-lg border border-line-strong bg-card px-2.5 py-1.5 text-center shadow-[var(--shadow-card)]"
            style={{ left: `${clamp(hx, 12, 88)}%` }}
          >
            <div className="nums text-sm font-semibold text-ink">{formatUsd(values[hover])}</div>
            {points?.[hover] && (
              <div className="text-xs text-faint">{formatDay(points[hover].t)}</div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
