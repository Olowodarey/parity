import { cn } from "@/lib/cn";

/**
 * Parity mark: two bars of different lengths settling toward equal — the idea
 * of comparing a token price against a reference until they reach parity.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      className={cn("size-7", className)}
      role="img"
      aria-label="Parity"
    >
      <rect x="1" y="1" width="26" height="26" rx="8" fill="var(--c-card)" stroke="var(--c-line-strong)" />
      <rect x="7" y="9.5" width="14" height="3" rx="1.5" fill="var(--c-accent)" />
      <rect x="7" y="15.5" width="9" height="3" rx="1.5" fill="var(--c-teal)" />
    </svg>
  );
}

export function Logo({
  className,
  wordmark = true,
}: {
  className?: string;
  wordmark?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      {wordmark && (
        <span className="text-lg font-semibold tracking-tight text-ink">Parity</span>
      )}
    </span>
  );
}
