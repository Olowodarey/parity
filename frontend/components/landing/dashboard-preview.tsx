"use client";

import { motion, useReducedMotion, type Variants } from "motion/react";
import { Sparkline } from "@/components/charts/sparkline";
import { AreaChart } from "@/components/charts/area-chart";
import { DemoBadge, StatusDot } from "@/components/shared/badge";
import { DATA_AS_OF, DEMO_ASSETS } from "@/lib/mock-data";
import { formatCompactUsd, formatSignedPct, formatUsd } from "@/lib/format";
import { cn } from "@/lib/cn";
import type { Asset } from "@/lib/types";

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.12 } },
};
const item: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

function premiumTone(pct: number) {
  return pct > 0 ? "pos" : pct < 0 ? "neg" : "accent";
}

function Row({ asset }: { asset: Asset }) {
  const tone = premiumTone(asset.premiumPct);
  const premiumColor =
    tone === "pos" ? "text-pos" : tone === "neg" ? "text-neg" : "text-muted";
  return (
    <motion.div
      variants={item}
      className="grid grid-cols-[1fr_auto] items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-card-raised sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)_auto]"
    >
      <div className="flex items-center gap-2 min-w-0">
        <span className="font-mono text-sm font-medium text-ink">{asset.symbol}</span>
        <span className="truncate text-xs text-faint">{asset.underlyingSymbol}</span>
      </div>
      <div className="hidden text-right sm:block">
        <div className="nums text-sm text-ink">{formatUsd(asset.tokenPrice)}</div>
        <div className="nums text-xs text-faint">ref {formatUsd(asset.referencePrice)}</div>
      </div>
      <div className="hidden items-center justify-end gap-2 sm:flex">
        <Sparkline values={asset.spark} tone={tone} width={56} height={22} animate={false} />
        <span className="nums text-xs text-faint">{formatCompactUsd(asset.liquidityUsd)}</span>
      </div>
      <div className={cn("nums text-right text-sm font-medium tabular-nums", premiumColor)}>
        {formatSignedPct(asset.premiumPct)}
      </div>
    </motion.div>
  );
}

/**
 * The hero signature: a custom market-intelligence dashboard preview. All
 * values are bundled sample data and labelled as such — never presented as live.
 */
export function DashboardPreview() {
  const reduce = useReducedMotion();
  const featured = DEMO_ASSETS[1]; // TSLAx — shows a discount
  const rows = DEMO_ASSETS.slice(0, 5);
  const tone = premiumTone(featured.premiumPct);

  return (
    <motion.div
      variants={reduce ? undefined : container}
      initial={reduce ? false : "hidden"}
      animate={reduce ? undefined : "show"}
      className="relative overflow-hidden rounded-[var(--radius-panel)] border border-line-strong bg-panel shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)]"
    >
      <div className="grid-faint absolute inset-0 opacity-40" aria-hidden />
      <div className="relative p-4 sm:p-5">
        {/* Header */}
        <motion.div variants={item} className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="text-sm font-medium text-ink">Market overview</span>
            <StatusDot tone="warn" label="Market closed" />
          </div>
          <div className="flex items-center gap-2.5">
            <DemoBadge />
          </div>
        </motion.div>

        {/* Featured asset */}
        <motion.div
          variants={item}
          className="mt-4 rounded-xl border border-line bg-card/60 p-4"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-base font-semibold text-ink">
                  {featured.symbol}
                </span>
                <span className="text-xs text-faint">{featured.name}</span>
              </div>
              <div className="nums mt-1 text-2xl font-semibold tracking-tight text-ink">
                {formatUsd(featured.tokenPrice)}
              </div>
              <div className="nums mt-0.5 text-xs text-faint">
                reference {formatUsd(featured.referencePrice)}
              </div>
            </div>
            <div className="text-right">
              <div className="nums text-sm font-medium text-neg">
                {formatSignedPct(featured.premiumPct)}
              </div>
              <div className="text-[0.7rem] text-faint">headline discount</div>
            </div>
          </div>
          <div className="mt-3">
            <AreaChart
              id="hero-featured"
              values={featured.spark}
              tone={tone}
              height={96}
              ariaLabel={`${featured.symbol} price path, sample data, falling`}
            />
          </div>
        </motion.div>

        {/* Column captions */}
        <motion.div
          variants={item}
          className="mt-4 hidden grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)_auto] gap-3 px-3 text-xs text-faint sm:grid"
        >
          <span>Token</span>
          <span className="text-right">Token / reference</span>
          <span className="text-right">Trend · liquidity</span>
          <span className="text-right">Premium</span>
        </motion.div>

        {/* Rows */}
        <div className="mt-1 flex flex-col">
          {rows.map((a) => (
            <Row key={a.symbol} asset={a} />
          ))}
        </div>

        <motion.p variants={item} className="mt-3 px-3 text-[0.7rem] leading-relaxed text-faint">
          Token price vs normalized reference price. Updated {DATA_AS_OF}.
        </motion.p>
      </div>
    </motion.div>
  );
}
