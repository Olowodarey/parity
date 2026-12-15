"use client";

import { useEffect, useState } from "react";
import { ArrowRight, RefreshCw } from "lucide-react";
import { Card } from "@/components/shared/card";
import { Badge, StatusDot } from "@/components/shared/badge";
import { fetchArbitrage } from "@/lib/api-client";
import { DATA_AS_OF, demoArbScan } from "@/lib/mock-data";
import { formatUsd, formatCompactUsd } from "@/lib/format";
import { cn } from "@/lib/cn";
import type { ArbScan } from "@/lib/types";

const SIZES = [200, 500, 2000];

/**
 * A plain data-quality read for a gap, from the shallower leg's tradable
 * liquidity: deeper pools make the quoted gap more trustworthy.
 */
function dataQuality(tradableUsd: number): { label: string; cls: string } {
  if (tradableUsd >= 3000) return { label: "Deep", cls: "bg-pos/10 text-pos" };
  if (tradableUsd >= 800) return { label: "Moderate", cls: "bg-warn/10 text-warn" };
  return { label: "Thin — low confidence", cls: "bg-neg/10 text-neg" };
}

export function ArbitrageView() {
  const [notional, setNotional] = useState(500);
  const [data, setData] = useState<ArbScan>(() => demoArbScan(500));
  const [isLive, setIsLive] = useState(false);
  const [asOf, setAsOf] = useState<string>(`Sample — ${DATA_AS_OF}`);
  const [error, setError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const id = setTimeout(() => {
      setLoading(true);
      void (async () => {
        const res = await fetchArbitrage(notional, 30, 1);
        if (cancelled) return;
        setData(res.data);
        setIsLive(!res.isDemo);
        setAsOf(res.isDemo ? `Sample — ${DATA_AS_OF}` : `Live — ${new Date().toLocaleTimeString()}`);
        setError(res.error);
        setLoading(false);
      })();
    }, 150);
    return () => {
      cancelled = true;
      clearTimeout(id);
    };
  }, [notional]);

  const best = data.opportunities[0];

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <h1 className="text-balance text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Cross-chain mispricing scanner
          </h1>
          <p className="mt-3 text-pretty text-lg leading-relaxed text-muted">
            The same tokenized asset trades on several chains at once. This scans the most-liquid
            names and ranks the widest live price gaps between venues that can actually fill a
            trade — all from CoinGecko.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {isLive ? <StatusDot tone="pos" pulse label="Live" /> : <Badge tone="warn">Sample</Badge>}
          <span className="hidden text-xs text-faint sm:inline">{asOf}</span>
          <RefreshCw className={cn("size-4 text-faint", loading && "animate-spin")} aria-hidden />
        </div>
      </div>

      {/* Trade size */}
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm text-faint">Trade size</span>
        <div className="flex items-center gap-1 rounded-full border border-line bg-card p-0.5" role="group" aria-label="Trade size">
          {SIZES.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={notional === s}
              onClick={() => setNotional(s)}
              className={cn(
                "rounded-full px-3.5 py-1 font-mono text-sm transition-colors",
                notional === s ? "bg-accent/15 text-accent" : "text-muted hover:text-ink",
              )}
            >
              {formatCompactUsd(s)}
            </button>
          ))}
        </div>
        <span className="text-sm text-faint">
          {data.scanned} assets scanned, {data.opportunities.length} gaps found
        </span>
      </div>

      {error && (
        <p className="rounded-lg border border-warn/30 bg-warn/10 px-4 py-3 text-sm text-warn">
          Live data unavailable ({error}); showing sample data.
        </p>
      )}

      {/* Headline */}
      {best && (
        <Card className="p-6">
          <p className="text-pretty text-lg leading-relaxed text-ink">
            Widest gap right now: <span className="font-semibold">{best.name}</span> is{" "}
            <span className="font-mono font-semibold text-pos">+{best.spreadPct}%</span> richer on{" "}
            <span className="font-semibold">{best.sellNetworkLabel}</span> than{" "}
            <span className="font-semibold">{best.buyNetworkLabel}</span>.
          </p>
          <p className="mt-2 text-sm text-faint">
            Gaps are driven by thin liquidity off Solana — informational, not trade advice.
          </p>
        </Card>
      )}

      {/* Table */}
      {data.opportunities.length > 0 ? (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse">
            <thead>
              <tr className="text-sm text-faint">
                <th scope="col" className="px-5 py-3.5 text-left font-medium">Asset</th>
                <th scope="col" className="px-5 py-3.5 text-left font-medium">Buy (cheap)</th>
                <th scope="col" className="px-5 py-3.5 text-left font-medium">Sell (rich)</th>
                <th scope="col" className="px-5 py-3.5 text-right font-medium">Spread</th>
                <th scope="col" className="px-5 py-3.5 text-right font-medium">Tradable</th>
                <th scope="col" className="px-5 py-3.5 text-right font-medium">Data quality</th>
              </tr>
            </thead>
            <tbody className={cn(loading && "opacity-60")}>
              {data.opportunities.map((o) => (
                <tr key={o.symbol} className="border-t border-line">
                  <td className="px-5 py-4 text-left">
                    <div className="font-medium text-ink">{o.symbol}</div>
                    <div className="text-xs text-faint">{o.name}</div>
                  </td>
                  <td className="px-5 py-4 text-left">
                    <div className="text-sm text-ink">{o.buyNetworkLabel}</div>
                    <div className="font-mono text-xs text-faint">{formatUsd(o.buyPrice)}</div>
                  </td>
                  <td className="px-5 py-4 text-left">
                    <div className="flex items-center gap-1.5 text-sm text-ink">
                      <ArrowRight className="size-3.5 text-faint" aria-hidden />
                      {o.sellNetworkLabel}
                    </div>
                    <div className="font-mono text-xs text-faint">{formatUsd(o.sellPrice)}</div>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <span className="inline-block rounded-full bg-pos/10 px-2.5 py-1 font-mono text-sm font-medium text-pos">
                      +{o.spreadPct}%
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right font-mono tabular-nums text-muted">
                    {formatCompactUsd(o.tradableLiquidityUsd)}
                  </td>
                  <td className="px-5 py-4 text-right">
                    {(() => {
                      const q = dataQuality(o.tradableLiquidityUsd);
                      return (
                        <span className={cn("inline-block rounded-full px-2.5 py-1 text-xs font-medium", q.cls)}>
                          {q.label}
                        </span>
                      );
                    })()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      ) : (
        <Card className="p-8 text-center text-muted">
          No cross-chain gaps above the threshold right now — prices are near parity across chains.
        </Card>
      )}

      <p className="text-sm text-faint">
        Per-chain prices and liquidity from CoinGecko and GeckoTerminal pools. The deepest-liquidity
        chain anchors a plausible-price band, so broken thin-pool prices are excluded. Capturing a
        gap requires bridging and incurs fees, slippage and time — this is a monitor, not advice.
      </p>
    </div>
  );
}
