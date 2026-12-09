"use client";

import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/shared/card";
import { Badge, StatusDot } from "@/components/shared/badge";
import { fetchAssets, fetchVenues } from "@/lib/api-client";
import { DATA_AS_OF, DEMO_ASSETS, demoVenues, getDemoAsset } from "@/lib/mock-data";
import { formatUsd, formatSignedPct, formatCompactUsd } from "@/lib/format";
import { cn } from "@/lib/cn";
import type { Asset, VenueComparison } from "@/lib/types";

const QUICK_AMOUNTS = [1_000, 5_000, 25_000, 100_000];
const DEFAULT_SYMBOL = "AAPLx";
const DEFAULT_AMOUNT = 5_000;

export function VenuesView() {
  const [assets, setAssets] = useState<Asset[]>(DEMO_ASSETS);
  const [symbol, setSymbol] = useState(DEFAULT_SYMBOL);
  const [amount, setAmount] = useState(DEFAULT_AMOUNT);
  const [data, setData] = useState<VenueComparison>(() =>
    demoVenues(getDemoAsset(DEFAULT_SYMBOL), DEFAULT_AMOUNT),
  );
  const [isLive, setIsLive] = useState(false);
  const [asOf, setAsOf] = useState<string>(`Sample data — ${DATA_AS_OF}`);
  const [error, setError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const res = await fetchAssets();
      if (cancelled || res.data.length === 0) return;
      setAssets(res.data);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const id = setTimeout(() => {
      setLoading(true);
      void (async () => {
        const res = await fetchVenues(symbol, amount);
        if (cancelled) return;
        setData(res.data);
        setIsLive(!res.isDemo);
        setAsOf(res.isDemo ? `Sample data — ${DATA_AS_OF}` : `Live — ${new Date().toLocaleTimeString()}`);
        setError(res.error);
        setLoading(false);
      })();
    }, 220);
    return () => {
      cancelled = true;
      clearTimeout(id);
    };
  }, [symbol, amount]);

  const deepest = useMemo(
    () => data.venues.find((v) => v.network === data.deepestNetwork) ?? data.venues[0],
    [data],
  );
  // Biggest absolute price gap from the deepest venue — the dislocation headline.
  const widestGap = useMemo(() => {
    const devs = data.venues
      .map((v) => v.deviationPct)
      .filter((d): d is number => d != null);
    if (devs.length === 0) return null;
    return devs.reduce((a, b) => (Math.abs(b) > Math.abs(a) ? b : a), 0);
  }, [data]);
  const fillable = data.venues.filter((v) => v.sufficientLiquidity).length;

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <h1 className="text-balance text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Where should you actually buy {symbol}?
          </h1>
          <p className="mt-3 text-pretty text-lg leading-relaxed text-muted">
            The same tokenized stock trades on several chains at different prices. This compares
            every venue by price and liquidity, straight from CoinGecko.
          </p>
        </div>
        {isLive ? (
          <StatusDot tone="pos" pulse label="Live" />
        ) : (
          <Badge tone="warn">{asOf}</Badge>
        )}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-end gap-5">
        <label className="block">
          <span className="mb-2 block text-sm text-faint">Asset</span>
          <div className="relative">
            <select
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              aria-label="Choose a tokenized asset"
              className="h-12 w-56 appearance-none rounded-xl border border-line-strong bg-card px-4 pr-10 font-medium text-ink transition-colors hover:border-accent/60 focus-visible:border-accent"
            >
              {assets.map((a) => (
                <option key={a.symbol} value={a.symbol}>
                  {a.name} ({a.symbol})
                </option>
              ))}
            </select>
            <span
              aria-hidden
              className="pointer-events-none absolute right-4 top-1/2 size-2 -translate-y-[0.3rem] rotate-45 border-b-2 border-r-2 border-muted"
            />
          </div>
        </label>
        <div>
          <span className="mb-2 block text-sm text-faint">Trade size</span>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Trade size">
            {QUICK_AMOUNTS.map((amt) => (
              <button
                key={amt}
                type="button"
                aria-pressed={amount === amt}
                onClick={() => setAmount(amt)}
                className={cn(
                  "h-12 rounded-full border px-4 font-mono text-sm transition-colors",
                  amount === amt
                    ? "border-accent/50 bg-accent/10 text-accent"
                    : "border-line bg-card text-muted hover:border-line-strong hover:text-ink",
                )}
              >
                {formatCompactUsd(amt)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <p className="rounded-lg border border-warn/30 bg-warn/10 px-4 py-3 text-sm text-warn">
          Live data unavailable ({error}); showing sample data.
        </p>
      )}

      {/* Headline */}
      <Card className="p-6">
        <p className="text-pretty text-lg leading-relaxed text-ink">
          <span className="font-semibold">{data.name}</span> trades deepest on{" "}
          <span className="font-semibold text-accent">{deepest?.networkLabel}</span> at{" "}
          <span className="font-mono">{formatUsd(deepest?.price ?? null)}</span> with{" "}
          <span className="font-mono">{formatCompactUsd(deepest?.liquidityUsd ?? 0)}</span> of
          liquidity.{" "}
          {widestGap != null && (
            <>
              Elsewhere it&rsquo;s as far as{" "}
              <span className="font-mono text-warn">{formatSignedPct(widestGap)}</span> off — thin
              pools you can&rsquo;t really trade.
            </>
          )}
        </p>
        <p className="mt-3 text-sm text-faint">
          {fillable} of {data.venues.length} chains can absorb {formatCompactUsd(data.notionalUsd)}.
        </p>
      </Card>

      {/* Venue table */}
      <Card className="overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse">
          <thead>
            <tr className="text-sm text-faint">
              <th scope="col" className="px-5 py-3.5 text-left font-medium">
                Chain
              </th>
              <th scope="col" className="px-5 py-3.5 text-right font-medium">
                Price
              </th>
              <th scope="col" className="px-5 py-3.5 text-right font-medium">
                vs deepest
              </th>
              <th scope="col" className="px-5 py-3.5 text-right font-medium">
                Liquidity
              </th>
              <th scope="col" className="px-5 py-3.5 text-right font-medium">
                24h volume
              </th>
              <th scope="col" className="px-5 py-3.5 text-right font-medium">
                Fill {formatCompactUsd(data.notionalUsd)}?
              </th>
            </tr>
          </thead>
          <tbody className={cn(loading && "opacity-60")}>
            {data.venues.map((v) => {
              const isDeepest = v.network === data.deepestNetwork;
              return (
                <tr key={v.network} className="border-t border-line">
                  <td className="px-5 py-4 text-left">
                    <span className="font-medium text-ink">{v.networkLabel}</span>
                    {isDeepest && (
                      <span className="ml-2 align-middle">
                        <Badge tone="accent">deepest</Badge>
                      </span>
                    )}
                    <div className="text-xs text-faint">
                      {v.poolCount} {v.poolCount === 1 ? "pool" : "pools"}
                    </div>
                  </td>
                  <td className="px-5 py-4 text-right font-mono tabular-nums text-ink">
                    {formatUsd(v.price)}
                  </td>
                  <td
                    className={cn(
                      "px-5 py-4 text-right font-mono tabular-nums",
                      v.deviationPct == null
                        ? "text-faint"
                        : Math.abs(v.deviationPct) >= 1
                          ? "text-warn"
                          : "text-muted",
                    )}
                  >
                    {v.deviationPct == null ? "reference" : formatSignedPct(v.deviationPct)}
                  </td>
                  <td className="px-5 py-4 text-right font-mono tabular-nums text-muted">
                    {formatCompactUsd(v.liquidityUsd)}
                  </td>
                  <td className="px-5 py-4 text-right font-mono tabular-nums text-muted">
                    {formatCompactUsd(v.volume24hUsd)}
                  </td>
                  <td className="px-5 py-4 text-right">
                    {v.sufficientLiquidity ? (
                      <Badge tone="pos">yes</Badge>
                    ) : (
                      <Badge tone="neutral">too thin</Badge>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>

      <p className="text-sm text-faint">
        Prices and liquidity per chain from CoinGecko and GeckoTerminal pools. The deepest-liquidity
        chain is taken as the reference; thin-pool prices on other chains are often stale and can&rsquo;t
        be traded at size.
      </p>
    </div>
  );
}
