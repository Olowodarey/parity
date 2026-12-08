"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw, Search } from "lucide-react";
import { OverviewStats } from "./overview-stats";
import { AssetsTable, type SortDir, type SortKey } from "./assets-table";
import { Badge, StatusDot } from "@/components/shared/badge";
import { fetchAssets, fetchOverview } from "@/lib/api-client";
import { DATA_AS_OF, DEMO_ASSETS, DEMO_OVERVIEW } from "@/lib/mock-data";
import { cn } from "@/lib/cn";
import type { Asset, Overview } from "@/lib/types";

const NUMERIC_KEYS: SortKey[] = [
  "tokenPrice",
  "premiumPct",
  "change24hPct",
  "liquidityUsd",
  "volume24hUsd",
];

export function MarketsDashboard() {
  const [assets, setAssets] = useState<Asset[]>(DEMO_ASSETS);
  const [overview, setOverview] = useState<Overview>(DEMO_OVERVIEW);
  const [isLive, setIsLive] = useState(false);
  const [refreshedAt, setRefreshedAt] = useState<string>(`Sample data — ${DATA_AS_OF}`);
  const [error, setError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("liquidityUsd");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  // No synchronous setState here — the loading flag is set by callers (below),
  // keeping the mount effect free of synchronous state updates.
  const load = useCallback(async () => {
    try {
      const [a, o] = await Promise.all([fetchAssets(), fetchOverview()]);
      if (a.data.length > 0) {
        setAssets(a.data);
        const live = !a.isDemo;
        setIsLive(live);
        setRefreshedAt(
          live ? `Updated ${new Date().toLocaleTimeString()}` : `Sample data — ${DATA_AS_OF}`,
        );
      }
      setOverview(o.data);
      setError(a.error ?? o.error);
    } finally {
      setLoading(false);
    }
  }, []);

  function refresh() {
    setLoading(true);
    void load();
  }

  useEffect(() => {
    void load();
    const id = setInterval(() => void load(), 60_000);
    return () => clearInterval(id);
  }, [load]);

  function onSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(NUMERIC_KEYS.includes(key) ? "desc" : "asc");
    }
  }

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? assets.filter(
          (a) =>
            a.symbol.toLowerCase().includes(q) ||
            a.name.toLowerCase().includes(q) ||
            a.underlyingSymbol.toLowerCase().includes(q),
        )
      : assets;
    const dir = sortDir === "asc" ? 1 : -1;
    return [...filtered].sort((x, y) => {
      if (sortKey === "symbol") return x.symbol.localeCompare(y.symbol) * dir;
      return (Number(x[sortKey]) - Number(y[sortKey])) * dir;
    });
  }, [assets, query, sortKey, sortDir]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-ink">Markets</h1>
          <p className="mt-2 max-w-xl text-pretty text-muted">
            Tokenized equities on Solana — token price against its underlying reference, premium,
            liquidity and 24h activity.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {isLive ? (
            <StatusDot tone="pos" pulse label="Live" />
          ) : (
            <Badge tone="warn">Sample data</Badge>
          )}
          <span className="hidden text-xs text-faint sm:inline">{refreshedAt}</span>
          <button
            onClick={refresh}
            disabled={loading}
            className="inline-flex h-9 items-center gap-2 rounded-full border border-line px-3 text-sm text-muted transition-colors hover:border-line-strong hover:text-ink disabled:opacity-60"
          >
            <RefreshCw className={cn("size-4", loading && "animate-spin")} aria-hidden />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <p className="rounded-lg border border-warn/30 bg-warn/10 px-4 py-3 text-sm text-warn">
          Live data unavailable ({error}); showing sample data.
        </p>
      )}

      <OverviewStats overview={overview} />

      {/* Toolbar */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search symbol or company"
            aria-label="Search assets"
            className="h-10 w-full rounded-full border border-line bg-panel pl-9 pr-4 text-sm text-ink placeholder:text-faint focus-visible:border-accent/60"
          />
        </div>
        <span className="shrink-0 text-sm text-faint">
          {rows.length} {rows.length === 1 ? "asset" : "assets"}
        </span>
      </div>

      {rows.length > 0 ? (
        <AssetsTable assets={rows} sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
      ) : (
        <div className="rounded-[var(--radius-card)] border border-line bg-panel px-6 py-16 text-center text-muted">
          {query ? `No assets match “${query}”.` : "No market data available."}
        </div>
      )}
    </div>
  );
}
