"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Badge, StatusDot } from "@/components/shared/badge";
import { AssetAvatar } from "@/components/markets/asset-avatar";
import { fetchAssets } from "@/lib/api-client";
import { DEMO_ASSETS, computeEffectiveCost } from "@/lib/mock-data";
import {
  formatCompactUsd,
  formatSignedPct,
  formatUsd,
  shortAddress,
} from "@/lib/format";
import { cn } from "@/lib/cn";
import type { Asset } from "@/lib/types";

const PRESETS = [500, 2500, 10000];

function signClass(pct: number | null) {
  if (pct == null) return "text-muted";
  return pct > 0 ? "text-pos" : pct < 0 ? "text-neg" : "text-muted";
}

type MetricRow = {
  label: string;
  render: (a: Asset, ctx: { size: number; isLive: boolean }) => React.ReactNode;
};

const ROWS: MetricRow[] = [
  { label: "Market price", render: (a) => <span className="nums text-ink">{formatUsd(a.tokenPrice)}</span> },
  {
    label: "Cross-chain parity",
    render: (a) =>
      a.crossChainGapPct == null ? (
        <span className="text-faint">—</span>
      ) : (
        <span className={cn("nums font-medium", signClass(a.crossChainGapPct))}>
          {formatSignedPct(a.crossChainGapPct)}
          {a.crossChainVenue ? (
            <span className="ml-1 text-xs font-normal text-faint">vs {a.crossChainVenue}</span>
          ) : null}
        </span>
      ),
  },
  { label: "Type", render: (a) => <span className="text-muted capitalize">{a.assetType}</span> },
  {
    label: "24h change",
    render: (a) => <span className={cn("nums", signClass(a.change24hPct))}>{formatSignedPct(a.change24hPct)}</span>,
  },
  { label: "Liquidity", render: (a) => <span className="nums text-muted">{formatCompactUsd(a.liquidityUsd)}</span> },
  { label: "24h volume", render: (a) => <span className="nums text-muted">{formatCompactUsd(a.volume24hUsd)}</span> },
  {
    label: "Effective cost (model)",
    render: (a, { size }) => {
      const est = computeEffectiveCost(a, size);
      const cost = est.priceImpactPct + est.feesPct;
      return <span className="nums text-ink">{cost.toFixed(2)}%</span>;
    },
  },
  {
    label: "Token address",
    render: (a) => (
      <span className="font-mono text-xs text-muted" title={a.mint}>
        {shortAddress(a.mint)}
      </span>
    ),
  },
  { label: "Chain", render: (a) => <span className="text-muted">{a.chain}</span> },
  { label: "Issuer", render: (a) => <span className="text-muted">{a.issuer}</span> },
  { label: "Redemption", render: () => <span className="text-faint">Issuer-dependent</span> },
  {
    label: "Data freshness",
    render: (_a, { isLive }) => <span className="text-faint">{isLive ? "Live" : "Sample"}</span>,
  },
];

export function CompareView() {
  const [assets, setAssets] = useState<Asset[]>(DEMO_ASSETS);
  const [isLive, setIsLive] = useState(false);
  const [selected, setSelected] = useState<string[]>(DEMO_ASSETS.slice(0, 3).map((a) => a.symbol));
  const [size, setSize] = useState(2500);

  useEffect(() => {
    let cancelled = false;
    fetchAssets().then((env) => {
      if (cancelled) return;
      if (!env.isDemo && env.data.length > 0) {
        setAssets(env.data);
        setIsLive(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  function toggle(symbol: string) {
    setSelected((cur) =>
      cur.includes(symbol) ? cur.filter((s) => s !== symbol) : [...cur, symbol],
    );
  }

  const columns = useMemo(
    () => assets.filter((a) => selected.includes(a.symbol)),
    [assets, selected],
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-ink">Compare</h1>
        <p className="mt-2 max-w-2xl text-pretty text-muted">
          Put tokenized assets side by side — price, cross-chain parity, liquidity and the estimated
          cost to trade at a chosen size. All from CoinGecko.
        </p>
        <p className="mt-3 max-w-2xl text-pretty text-sm text-faint">
          Each supported company currently has one tokenized representation (xStocks). As more
          issuers are supported, additional representations of the same company appear here as extra
          columns — this is the cross-issuer comparison framework, not a claim of multiple issuers today.
        </p>
      </div>

      {/* Asset picker */}
      <div className="flex flex-wrap items-center gap-2">
        {assets.map((a) => {
          const on = selected.includes(a.symbol);
          return (
            <button
              key={a.symbol}
              onClick={() => toggle(a.symbol)}
              aria-pressed={on}
              className={cn(
                "rounded-full border px-3 py-1.5 font-mono text-sm transition-colors",
                on ? "border-accent/50 bg-accent/10 text-accent" : "border-line text-muted hover:text-ink",
              )}
            >
              {a.symbol}
            </button>
          );
        })}
        <span className="ml-1 text-xs text-faint">{isLive ? "Live data" : "Sample data"}</span>
      </div>

      {/* Size selector for effective cost */}
      <div className="flex items-center gap-3">
        <span className="text-sm text-muted">Effective cost at</span>
        {PRESETS.map((p) => (
          <button
            key={p}
            onClick={() => setSize(p)}
            aria-pressed={p === size}
            className={cn(
              "rounded-full border px-2.5 py-1 text-xs transition-colors",
              p === size ? "border-accent/50 bg-accent/10 text-accent" : "border-line text-muted hover:text-ink",
            )}
          >
            {formatCompactUsd(p)}
          </button>
        ))}
      </div>

      {columns.length === 0 ? (
        <div className="rounded-[var(--radius-card)] border border-line bg-panel px-6 py-16 text-center text-muted">
          Select at least one asset to compare.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-[var(--radius-card)] border border-line">
          <table className="w-full min-w-[520px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-line bg-panel">
                <th scope="col" className="px-4 py-3 text-left font-medium text-faint">Metric</th>
                {columns.map((a) => (
                  <th key={a.symbol} scope="col" className="px-4 py-3 text-left">
                    <Link href={`/assets/${a.symbol}`} className="group flex items-center gap-2">
                      <AssetAvatar src={a.logoUrl} symbol={a.symbol} size={24} />
                      <span className="flex flex-col">
                        <span className="font-mono font-semibold text-ink transition-colors group-hover:text-accent">
                          {a.symbol}
                        </span>
                        <span className="text-xs font-normal text-faint">{a.name}</span>
                      </span>
                    </Link>
                    <div className="mt-1.5">
                      <Badge tone="neutral">{a.issuer}</Badge>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row) => (
                <tr key={row.label} className="border-b border-line last:border-0">
                  <th scope="row" className="px-4 py-3 text-left font-normal text-muted">
                    {row.label}
                  </th>
                  {columns.map((a) => (
                    <td key={a.symbol} className="px-4 py-3">
                      {row.render(a, { size, isLive })}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="flex items-center gap-2 text-xs text-faint">
        <StatusDot tone="warn" label="Effective cost is a model estimate" />
        — open an asset for the live Jupiter-quoted cost.
      </p>
    </div>
  );
}
