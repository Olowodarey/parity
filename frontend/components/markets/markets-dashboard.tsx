"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw, Search } from "lucide-react";
import { OverviewStats } from "./overview-stats";
import { AssetsTable, type SortDir, type SortKey } from "./assets-table";
import { Badge, StatusDot } from "@/components/shared/badge";
import { Pagination } from "@/components/shared/pagination";
import { fetchAssets, fetchOverview } from "@/lib/api-client";
import { DATA_AS_OF, DEMO_ASSETS, DEMO_OVERVIEW } from "@/lib/mock-data";
import { cn } from "@/lib/cn";
import type { Asset, Overview } from "@/lib/types";

const NUMERIC_KEYS: SortKey[] = [
  "tokenPrice",
  "crossChainGapPct",
  "change24hPct",
  "liquidityUsd",
  "volume24hUsd",
];

/** One-click sort presets so the performers (or the deepest/most active) rise. */
const PRESETS: { label: string; key: SortKey; dir: SortDir }[] = [
  { label: "Most liquid", key: "liquidityUsd", dir: "desc" },
  { label: "Top gainers", key: "change24hPct", dir: "desc" },
  { label: "Top losers", key: "change24hPct", dir: "asc" },
  { label: "Most active", key: "volume24hUsd", dir: "desc" },
  { label: "Biggest cross-chain gap", key: "crossChainGapPct", dir: "desc" },
];

/** Hide dust below this liquidity when "Tradeable only" is on. */
const MIN_TRADEABLE_LIQ = 10_000;

const PAGE_SIZE = 25;

/** Asset-class tabs (value is the Asset.assetType, or "all"). */
const CATEGORIES: { label: string; value: "all" | Asset["assetType"] }[] = [
  { label: "All", value: "all" },
  { label: "Stocks", value: "stock" },
  { label: "ETFs", value: "etf" },
  { label: "Commodities", value: "commodity" },
  { label: "Indices", value: "index" },
];

/** "Top N" scope — caps the ranked list to the strongest by the current sort. */
const SCOPES: { label: string; limit: number | null }[] = [
  { label: "Top 100", limit: 100 },
  { label: "Top 250", limit: 250 },
  { label: "All", limit: null },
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
  const [tradeableOnly, setTradeableOnly] = useState(false);
  const [category, setCategory] = useState<"all" | Asset["assetType"]>("all");
  const [scopeLimit, setScopeLimit] = useState<number | null>(100);
  const [page, setPage] = useState(1);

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
    setPage(1);
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(NUMERIC_KEYS.includes(key) ? "desc" : "asc");
    }
  }

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    let filtered = q
      ? assets.filter(
          (a) =>
            a.symbol.toLowerCase().includes(q) ||
            a.name.toLowerCase().includes(q) ||
            a.underlyingSymbol.toLowerCase().includes(q),
        )
      : assets;
    if (tradeableOnly) {
      filtered = filtered.filter((a) => a.liquidityUsd >= MIN_TRADEABLE_LIQ);
    }
    if (category !== "all") {
      filtered = filtered.filter((a) => a.assetType === category);
    }
    const dir = sortDir === "asc" ? 1 : -1;
    const sorted = [...filtered].sort((x, y) => {
      if (sortKey === "symbol") return x.symbol.localeCompare(y.symbol) * dir;
      const xv = x[sortKey];
      const yv = y[sortKey];
      // Missing values (e.g. premium with no reference) always sink to the end.
      if (xv == null && yv == null) return 0;
      if (xv == null) return 1;
      if (yv == null) return -1;
      return (Number(xv) - Number(yv)) * dir;
    });
    // "Top N" caps the already-sorted list to the strongest by the current sort.
    return scopeLimit != null ? sorted.slice(0, scopeLimit) : sorted;
  }, [assets, query, sortKey, sortDir, tradeableOnly, category, scopeLimit]);

  // Counts per category (from the full live set) for the tab labels.
  const catCounts = useMemo(() => {
    const m: Record<string, number> = { all: assets.length };
    for (const a of assets) m[a.assetType] = (m[a.assetType] ?? 0) + 1;
    return m;
  }, [assets]);

  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const safePage = Math.min(Math.max(1, page), pageCount);
  const pagedRows = rows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-ink">Markets</h1>
          <p className="mt-2 max-w-xl text-pretty text-muted">
            Tokenized stocks, ETFs and commodities on Solana — live price, cross-chain parity,
            liquidity and 24h activity, from the 800+ assets discoverable through CoinGecko.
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

      {/* Category tabs */}
      <div className="flex flex-wrap gap-1 border-b border-line" role="tablist" aria-label="Asset class">
        {CATEGORIES.map((c) => {
          const active = category === c.value;
          const count = catCounts[c.value] ?? 0;
          return (
            <button
              key={c.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setCategory(c.value);
                setPage(1);
              }}
              className={cn(
                "-mb-px border-b-2 px-4 py-2.5 text-sm transition-colors",
                active
                  ? "border-accent text-ink"
                  : "border-transparent text-muted hover:text-ink",
              )}
            >
              {c.label}
              {count > 0 && <span className="ml-1.5 text-xs text-faint">{count}</span>}
            </button>
          );
        })}
      </div>

      {/* Toolbar */}
      <div className="space-y-4">
        {/* Sort presets + scope */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Sort presets">
          {PRESETS.map((p) => {
            const active = sortKey === p.key && sortDir === p.dir;
            return (
              <button
                key={p.label}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setSortKey(p.key);
                  setSortDir(p.dir);
                  setPage(1);
                }}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-sm transition-colors",
                  active
                    ? "border-accent/50 bg-accent/10 text-accent"
                    : "border-line bg-card text-muted hover:border-line-strong hover:text-ink",
                )}
              >
                {p.label}
              </button>
            );
          })}
          </div>

          {/* Top-N scope */}
          <div className="flex items-center gap-1 rounded-full border border-line bg-card p-0.5" role="group" aria-label="How many to show">
            {SCOPES.map((s) => {
              const active = scopeLimit === s.limit;
              return (
                <button
                  key={s.label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setScopeLimit(s.limit);
                    setPage(1);
                  }}
                  className={cn(
                    "rounded-full px-3 py-1 text-sm transition-colors",
                    active ? "bg-accent/15 text-accent" : "text-muted hover:text-ink",
                  )}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Search + filters */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="relative w-full max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint" aria-hidden />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search symbol or company"
                aria-label="Search assets"
                className="h-10 w-full rounded-full border border-line bg-panel pl-9 pr-4 text-sm text-ink placeholder:text-faint focus-visible:border-accent/60"
              />
            </div>
            <label className="flex cursor-pointer select-none items-center gap-2 text-sm text-muted">
              <input
                type="checkbox"
                checked={tradeableOnly}
                onChange={(e) => {
                  setTradeableOnly(e.target.checked);
                  setPage(1);
                }}
                className="size-4 rounded border-line bg-card accent-accent"
              />
              Tradeable only
            </label>
          </div>
          <span className="shrink-0 text-sm text-faint">
            {rows.length}
            {tradeableOnly || query ? ` of ${assets.length}` : ""}{" "}
            {rows.length === 1 ? "asset" : "assets"}
          </span>
        </div>
      </div>

      {rows.length > 0 ? (
        <div className="space-y-6">
          <AssetsTable assets={pagedRows} sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
          {pageCount > 1 && (
            <div className="flex flex-col items-center gap-3">
              <Pagination page={safePage} pageCount={pageCount} onPage={setPage} />
              <p className="text-xs text-faint">
                Showing {(safePage - 1) * PAGE_SIZE + 1}–
                {Math.min(safePage * PAGE_SIZE, rows.length)} of {rows.length}
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-[var(--radius-card)] border border-line bg-panel px-6 py-16 text-center text-muted">
          {query ? `No assets match “${query}”.` : "No market data available."}
        </div>
      )}
    </div>
  );
}
