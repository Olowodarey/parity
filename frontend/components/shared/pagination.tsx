"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

/** Page numbers with gaps: 1 … 4 5 6 … 20. First, last and current±1 always show. */
function buildPages(page: number, total: number): (number | "gap")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const keep = new Set<number>([1, total, page, page - 1, page + 1]);
  const sorted = [...keep].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  let prev = 0;
  for (const p of sorted) {
    if (p - prev > 1) out.push("gap");
    out.push(p);
    prev = p;
  }
  return out;
}

const cell =
  "grid h-9 min-w-9 place-items-center rounded-lg border px-2 text-sm transition-colors";

export function Pagination({
  page,
  pageCount,
  onPage,
}: {
  page: number;
  pageCount: number;
  onPage: (page: number) => void;
}) {
  if (pageCount <= 1) return null;
  const items = buildPages(page, pageCount);

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-center gap-1.5"
    >
      <button
        type="button"
        onClick={() => onPage(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
        className={cn(
          cell,
          "border-line bg-card text-muted hover:border-line-strong hover:text-ink disabled:pointer-events-none disabled:opacity-40",
        )}
      >
        <ChevronLeft className="size-4" aria-hidden />
      </button>

      {items.map((it, i) =>
        it === "gap" ? (
          <span key={`gap-${i}`} className="px-1 text-faint" aria-hidden>
            …
          </span>
        ) : (
          <button
            key={it}
            type="button"
            onClick={() => onPage(it)}
            aria-label={`Page ${it}`}
            aria-current={it === page ? "page" : undefined}
            className={cn(
              cell,
              "tabular-nums",
              it === page
                ? "border-accent/50 bg-accent/10 font-medium text-accent"
                : "border-line bg-card text-muted hover:border-line-strong hover:text-ink",
            )}
          >
            {it}
          </button>
        ),
      )}

      <button
        type="button"
        onClick={() => onPage(page + 1)}
        disabled={page >= pageCount}
        aria-label="Next page"
        className={cn(
          cell,
          "border-line bg-card text-muted hover:border-line-strong hover:text-ink disabled:pointer-events-none disabled:opacity-40",
        )}
      >
        <ChevronRight className="size-4" aria-hidden />
      </button>
    </nav>
  );
}
