"use client";

import { useEffect, useState } from "react";
import { fetchTicker } from "@/lib/api-client";
import { StatusDot } from "@/components/shared/badge";
import { formatSignedPct, formatUsd } from "@/lib/format";
import type { TickerItem } from "@/lib/types";
import { cn } from "@/lib/cn";

type State =
  | { phase: "loading" }
  | { phase: "ready"; items: TickerItem[]; isDemo: boolean; asOf: string; error?: string }
  | { phase: "empty" };

function premiumClass(pct: number | null) {
  if (pct == null) return "text-muted";
  return pct > 0 ? "text-pos" : pct < 0 ? "text-neg" : "text-muted";
}

function Item({ item }: { item: TickerItem }) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap px-1 text-sm">
      <span className="font-mono font-medium text-ink">{item.symbol}</span>
      <span className="nums text-muted">{formatUsd(item.tokenPrice)}</span>
      <span className={cn("nums font-medium", premiumClass(item.premiumPct))}>
        {formatSignedPct(item.premiumPct)}
      </span>
    </span>
  );
}

export function MarketTicker() {
  const [state, setState] = useState<State>({ phase: "loading" });

  useEffect(() => {
    let cancelled = false;
    fetchTicker().then((env) => {
      if (cancelled) return;
      if (!env.data.length) return setState({ phase: "empty" });
      setState({
        phase: "ready",
        items: env.data,
        isDemo: env.isDemo,
        asOf: env.asOf,
        error: env.error,
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const label =
    state.phase === "ready" && state.error
      ? "Live unavailable — sample"
      : "Sample data";

  return (
    <section id="markets" aria-label="Sample market ticker" className="border-y border-line bg-panel">
      <div className="mx-auto flex w-full max-w-[1400px] items-stretch">
        <div className="flex shrink-0 items-center gap-2 border-r border-line px-5 py-3">
          <StatusDot tone="warn" label={label} pulse />
        </div>

        <div className="motion-reduce:overflow-x-auto relative flex-1 overflow-hidden py-3">
          {/* edge fades */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12"
            style={{ background: "linear-gradient(to right, var(--c-panel), transparent)" }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12"
            style={{ background: "linear-gradient(to left, var(--c-panel), transparent)" }}
          />

          {state.phase === "loading" && (
            <div className="flex gap-8 px-4" aria-hidden>
              {Array.from({ length: 6 }).map((_, i) => (
                <span key={i} className="h-4 w-28 animate-pulse rounded bg-card-raised" />
              ))}
            </div>
          )}

          {state.phase === "empty" && (
            <p className="px-4 text-sm text-faint">No market data available.</p>
          )}

          {state.phase === "ready" && (
            <div className="marquee-track flex w-max items-center gap-8 px-4">
              {state.items.map((it) => (
                <Item key={it.symbol} item={it} />
              ))}
              {/* duplicate set for a seamless loop; hidden from assistive tech */}
              {state.items.map((it) => (
                <span aria-hidden key={`dup-${it.symbol}`}>
                  <Item item={it} />
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="hidden shrink-0 items-center border-l border-line px-5 py-3 text-xs text-faint lg:flex">
          {state.phase === "ready" ? `Updated ${state.asOf}` : "Loading…"}
        </div>
      </div>
    </section>
  );
}
