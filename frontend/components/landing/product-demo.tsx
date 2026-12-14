"use client";

import { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Section, SectionIntro } from "@/components/shared/section";
import { Card } from "@/components/shared/card";
import { Badge, DemoBadge } from "@/components/shared/badge";
import { Tabs } from "@/components/shared/tabs";
import { Tooltip } from "@/components/shared/tooltip";
import { AnimatedNumber } from "@/components/shared/animated-number";
import { AreaChart } from "@/components/charts/area-chart";
import { computeEffectiveCost, DATA_AS_OF, DEMO_ASSETS } from "@/lib/mock-data";
import { formatPct, formatSignedPct, formatUsd, formatCompactUsd } from "@/lib/format";
import { cn } from "@/lib/cn";

const OPTIONS = ["TSLAx", "AAPLx", "NVDAx", "GOOGLx"];
const PRESETS = [500, 2500, 10000, 20000];
const CURVE_SIZES = [250, 500, 1000, 2500, 5000, 10000, 20000, 25000];

function signClass(pct: number | null) {
  if (pct == null) return "text-muted";
  return pct > 0 ? "text-pos" : pct < 0 ? "text-neg" : "text-ink";
}

function Metric({
  label,
  children,
  hint,
}: {
  label: React.ReactNode;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-line py-2.5 last:border-0">
      <span className="text-sm text-muted">
        {hint ? <Tooltip content={hint}>{label}</Tooltip> : label}
      </span>
      <span className="nums text-sm font-medium text-ink">{children}</span>
    </div>
  );
}

export function ProductDemo() {
  const [symbol, setSymbol] = useState("TSLAx");
  const [notional, setNotional] = useState(2500);

  const asset = useMemo(() => DEMO_ASSETS.find((a) => a.symbol === symbol) ?? DEMO_ASSETS[1], [symbol]);
  const est = useMemo(() => computeEffectiveCost(asset, notional), [asset, notional]);
  const curve = useMemo(
    () => CURVE_SIZES.map((s) => computeEffectiveCost(asset, s).effectivePremiumPct ?? 0),
    [asset],
  );

  const headlineIsDiscount = (est.headlinePremiumPct ?? 0) < 0;

  const controls = (
    <div className="rounded-xl border border-line bg-panel/60 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Choose an asset">
          {OPTIONS.map((s) => (
            <button
              key={s}
              onClick={() => setSymbol(s)}
              aria-pressed={s === symbol}
              className={cn(
                "rounded-full border px-3 py-1.5 font-mono text-sm transition-colors",
                s === symbol
                  ? "border-accent/50 bg-accent/10 text-accent"
                  : "border-line text-muted hover:text-ink",
              )}
            >
              {s}
            </button>
          ))}
        </div>
        <DemoBadge />
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between">
          <label htmlFor="notional" className="text-sm text-muted">
            Transaction size
          </label>
          <output htmlFor="notional" className="nums text-base font-semibold text-ink">
            {formatUsd(notional)}
          </output>
        </div>
        <input
          id="notional"
          type="range"
          min={100}
          max={25000}
          step={100}
          value={notional}
          onChange={(e) => setNotional(Number(e.target.value))}
          aria-valuetext={formatUsd(notional)}
          className="mt-3 w-full accent-[var(--c-accent)]"
        />
        <div className="mt-3 flex flex-wrap gap-1.5">
          {PRESETS.map((p) => (
            <button
              key={p}
              onClick={() => setNotional(p)}
              aria-pressed={p === notional}
              className={cn(
                "rounded-full border px-2.5 py-1 text-xs transition-colors",
                p === notional
                  ? "border-accent/50 bg-accent/10 text-accent"
                  : "border-line text-muted hover:text-ink",
              )}
            >
              {formatCompactUsd(p)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const beginner = (
    <div className="grid gap-5">
      <p className="text-pretty text-lg leading-relaxed text-ink">
        A <span className="nums font-semibold">{formatUsd(notional)}</span> transaction in{" "}
        <span className="font-mono">{asset.symbol}</span>.
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <div className="rounded-lg border border-line bg-panel/60 px-4 py-3">
          <div className="text-xs text-faint">Headline {headlineIsDiscount ? "discount" : "premium"}</div>
          <div className={cn("nums mt-1 text-xl font-semibold", signClass(est.headlinePremiumPct))}>
            {formatSignedPct(est.headlinePremiumPct)}
          </div>
        </div>
        <ArrowRight className="size-5 text-faint" aria-hidden />
        <div className="rounded-lg border border-accent/30 bg-accent/5 px-4 py-3">
          <div className="text-xs text-faint">Estimated effective premium</div>
          <div className={cn("nums mt-1 text-xl font-semibold", signClass(est.effectivePremiumPct))}>
            <AnimatedNumber value={est.effectivePremiumPct ?? 0} format={(n) => formatSignedPct(n)} />
          </div>
        </div>
      </div>

      <p className="text-pretty leading-relaxed text-muted">
        The headline number compares the token price to its{" "}
        <Tooltip content="A normalized price for the underlying stock the token tracks, used as the comparison point.">
          reference price
        </Tooltip>
        . Once we add estimated{" "}
        <Tooltip content="How much your own trade moves the price, based on how much liquidity is in the pool. Bigger trades move it more.">
          price impact
        </Tooltip>{" "}
        and fees, the estimated effective premium is closer to what the transaction costs. Move the
        slider to see it change with size.
      </p>

      <p className="text-sm text-faint">This is a simulation for illustration, not a guaranteed quote.</p>
    </div>
  );

  const advanced = (
    <div className="grid gap-6 lg:grid-cols-2">
      <div>
        <Metric label="Token price">{formatUsd(est.tokenPrice)}</Metric>
        <Metric
          label="Normalized reference price"
          hint="The underlying equity reference, normalized for any token multiplier."
        >
          {formatUsd(est.referencePrice)}
        </Metric>
        <Metric label="Headline premium" hint="(token price − reference) ÷ reference.">
          <span className={signClass(est.headlinePremiumPct)}>{formatSignedPct(est.headlinePremiumPct)}</span>
        </Metric>
        <Metric label="Pool liquidity" hint="Total value in the pool. Not the same as executable depth.">
          {formatCompactUsd(est.poolLiquidityUsd)}
        </Metric>
        <Metric label="Estimated price impact" hint="Scales with trade size relative to pool liquidity.">
          <AnimatedNumber value={est.priceImpactPct} format={(n) => formatPct(n)} />
        </Metric>
        <Metric label="Fees">{formatPct(est.feesPct)}</Metric>
        <Metric label="Average execution price">
          <AnimatedNumber value={est.avgExecutionPrice} format={(n) => formatUsd(n)} />
        </Metric>
        <Metric label="Effective premium">
          <span className={signClass(est.effectivePremiumPct)}>
            <AnimatedNumber value={est.effectivePremiumPct ?? 0} format={(n) => formatSignedPct(n)} />
          </span>
        </Metric>
        <Metric label="Data timestamp">{DATA_AS_OF}</Metric>
      </div>

      <div className="flex flex-col">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted">Effective premium vs transaction size</span>
          <Badge tone="neutral">$250 to $25K</Badge>
        </div>
        <div className="mt-3 flex-1 rounded-xl border border-line bg-panel/60 p-4">
          <AreaChart
            id="cost-curve"
            values={curve}
            tone={(est.effectivePremiumPct ?? 0) >= 0 ? "pos" : "neg"}
            height={150}
            animate={false}
            ariaLabel="Effective premium rising as transaction size increases, sample data"
          />
          <p className="mt-3 text-xs leading-relaxed text-faint">
            As size grows, price impact increases and the effective premium moves against you.
            Method:{" "}
            <a href="#methodology" className="text-accent hover:text-ink">
              see methodology
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <Section id="demo" tone="panel">
      <SectionIntro
        label="Interactive demo"
        title="See beyond the headline price."
        lead="The same data, two depths of detail. Start simple, then reveal the full calculation — and change the transaction size to watch the estimate move."
      />

      <div className="mx-auto mt-12 max-w-4xl">
        <Card className="p-6 sm:p-7">
          {controls}
          <Tabs
            className="mt-6"
            ariaLabel="Demo detail level"
            items={[
              { id: "beginner", label: "Beginner view", content: beginner },
              { id: "advanced", label: "Advanced view", content: advanced },
            ]}
          />
        </Card>
      </div>
    </Section>
  );
}
