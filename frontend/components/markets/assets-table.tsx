"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronRight, ChevronUp } from "lucide-react";
import { Sparkline } from "@/components/charts/sparkline";
import { AssetAvatar } from "@/components/markets/asset-avatar";
import { StatusDot } from "@/components/shared/badge";
import { formatCompactUsd, formatSignedPct, formatUsd, MARKET_STATUS_LABEL } from "@/lib/format";
import { cn } from "@/lib/cn";
import type { Asset } from "@/lib/types";

export type SortKey =
  | "symbol"
  | "tokenPrice"
  | "crossChainGapPct"
  | "change24hPct"
  | "liquidityUsd"
  | "volume24hUsd";
export type SortDir = "asc" | "desc";

function signClass(pct: number | null) {
  if (pct == null) return "text-muted";
  return pct > 0 ? "text-pos" : pct < 0 ? "text-neg" : "text-muted";
}
function premiumTone(pct: number | null) {
  if (pct == null) return "accent";
  return pct > 0 ? "pos" : pct < 0 ? "neg" : "accent";
}
function statusTone(status: Asset["marketStatus"]) {
  return status === "open" ? "pos" : status === "closed" ? "warn" : "accent";
}

type Col = {
  key?: SortKey;
  label: string;
  align: "left" | "right";
  cellClass?: string;
};

const COLS: Col[] = [
  { key: "symbol", label: "Asset", align: "left" },
  { key: "tokenPrice", label: "Token", align: "right" },
  { key: "crossChainGapPct", label: "Parity", align: "right" },
  { key: "change24hPct", label: "24h", align: "right", cellClass: "hidden sm:table-cell" },
  { key: "liquidityUsd", label: "Liquidity", align: "right", cellClass: "hidden md:table-cell" },
  { key: "volume24hUsd", label: "Volume", align: "right", cellClass: "hidden lg:table-cell" },
  { label: "Trend", align: "right", cellClass: "hidden sm:table-cell" },
  { label: "Status", align: "right" },
];

export function AssetsTable({
  assets,
  sortKey,
  sortDir,
  onSort,
}: {
  assets: Asset[];
  sortKey: SortKey;
  sortDir: SortDir;
  onSort: (key: SortKey) => void;
}) {
  const router = useRouter();
  return (
    <div className="overflow-x-auto rounded-[var(--radius-card)] border border-line">
      <table className="w-full min-w-[640px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-line bg-panel">
            {COLS.map((col, i) => {
              const active = col.key && col.key === sortKey;
              return (
                <th
                  key={i}
                  scope="col"
                  aria-sort={active ? (sortDir === "asc" ? "ascending" : "descending") : undefined}
                  className={cn(
                    "px-4 py-3 font-medium text-faint",
                    col.align === "right" ? "text-right" : "text-left",
                    col.cellClass,
                  )}
                >
                  {col.key ? (
                    <button
                      onClick={() => onSort(col.key!)}
                      className={cn(
                        "inline-flex items-center gap-1 rounded transition-colors hover:text-ink",
                        col.align === "right" && "flex-row-reverse",
                        active && "text-ink",
                      )}
                    >
                      {col.label}
                      {active &&
                        (sortDir === "asc" ? (
                          <ChevronUp className="size-3.5" aria-hidden />
                        ) : (
                          <ChevronDown className="size-3.5" aria-hidden />
                        ))}
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {assets.map((a) => (
            <tr
              key={a.symbol}
              onClick={(e) => {
                // ignore clicks that were really text selection or on the link itself
                if (window.getSelection()?.toString()) return;
                if ((e.target as HTMLElement).closest("a")) return;
                router.push(`/assets/${a.symbol}`);
              }}
              className="group cursor-pointer border-b border-line/70 transition-colors last:border-0 hover:bg-card"
            >
              <th scope="row" className="px-4 py-3 text-left font-normal">
                <Link
                  href={`/assets/${a.symbol}`}
                  className="flex items-center gap-2.5"
                  aria-label={`${a.name} (${a.symbol}) details`}
                >
                  <AssetAvatar src={a.logoUrl} symbol={a.symbol} />
                  <span className="font-mono font-medium text-ink transition-colors group-hover:text-accent">
                    {a.symbol}
                  </span>
                  <span className="truncate text-xs text-faint">{a.name}</span>
                </Link>
              </th>
              <td className="nums px-4 py-3 text-right">
                <div className="text-ink">{formatUsd(a.tokenPrice)}</div>
              </td>
              <td className="nums px-4 py-3 text-right font-medium">
                {a.crossChainGapPct == null ? (
                  <span className="text-faint">—</span>
                ) : (
                  <span className={signClass(a.crossChainGapPct)}>
                    <span>{formatSignedPct(a.crossChainGapPct)}</span>
                    {a.crossChainVenue && (
                      <span className="ml-1 text-xs font-normal text-faint">
                        vs {a.crossChainVenue}
                      </span>
                    )}
                  </span>
                )}
              </td>
              <td className={cn("nums px-4 py-3 text-right hidden sm:table-cell", signClass(a.change24hPct))}>
                {formatSignedPct(a.change24hPct)}
              </td>
              <td className="nums px-4 py-3 text-right text-muted hidden md:table-cell">
                {formatCompactUsd(a.liquidityUsd)}
              </td>
              <td className="nums px-4 py-3 text-right text-muted hidden lg:table-cell">
                {formatCompactUsd(a.volume24hUsd)}
              </td>
              <td className="px-4 py-3 hidden sm:table-cell">
                <div className="flex justify-end">
                  <Sparkline values={a.spark} tone={premiumTone(a.change24hPct)} width={72} height={24} animate={false} />
                </div>
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-2">
                  <StatusDot tone={statusTone(a.marketStatus)} label={MARKET_STATUS_LABEL[a.marketStatus] ?? a.marketStatus} />
                  <ChevronRight
                    className="size-4 -translate-x-1 text-faint opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100"
                    aria-hidden
                  />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
