import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Tone = "neutral" | "accent" | "teal" | "pos" | "neg" | "warn";

const tones: Record<Tone, string> = {
  neutral: "border-line-strong bg-card text-muted",
  accent: "border-accent/30 bg-accent/10 text-accent",
  teal: "border-teal/30 bg-teal/10 text-teal",
  pos: "border-pos/30 bg-pos/10 text-pos",
  neg: "border-neg/30 bg-neg/10 text-neg",
  warn: "border-warn/30 bg-warn/10 text-warn",
};

export function Badge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: Tone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/** A small status indicator: a state dot paired with a label (never decorative). */
export function StatusDot({
  tone = "neutral",
  label,
  pulse = false,
}: {
  tone?: Tone;
  label: string;
  pulse?: boolean;
}) {
  const dot: Record<Tone, string> = {
    neutral: "bg-faint",
    accent: "bg-accent",
    teal: "bg-teal",
    pos: "bg-pos",
    neg: "bg-neg",
    warn: "bg-warn",
  };
  return (
    <span className="inline-flex items-center gap-2 text-xs text-muted">
      <span className={cn("size-1.5 rounded-full", dot[tone], pulse && "live-dot")} aria-hidden />
      {label}
    </span>
  );
}

/** Explicit "this is sample data" marker used anywhere demo numbers appear. */
export function DemoBadge({ className }: { className?: string }) {
  return (
    <Badge tone="warn" className={className}>
      Sample data
    </Badge>
  );
}
