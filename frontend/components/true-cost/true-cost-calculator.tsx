"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Card } from "@/components/shared/card";
import { Button } from "@/components/shared/button";
import { Badge, StatusDot } from "@/components/shared/badge";
import { TokenSafety } from "@/components/token/token-safety";
import { BuyButton } from "@/components/swap/buy-button";
import { createAlert, fetchAssets, fetchCostEstimate } from "@/lib/api-client";
import { DATA_AS_OF, DEMO_ASSETS, computeEffectiveCost, getDemoAsset } from "@/lib/mock-data";
import { formatUsd, formatSignedPct, formatCompactUsd } from "@/lib/format";
import { cn } from "@/lib/cn";
import type { Asset, CostEstimate } from "@/lib/types";

const QUICK_AMOUNTS = [500, 2500, 10_000, 50_000];
const DEFAULT_SYMBOL = "AAPLx";
const DEFAULT_AMOUNT = 2500;

/** Sign-aware tone: a premium is a cost (amber), a discount is in your favour (green). */
function premiumTone(pct: number | null): "warn" | "pos" | "muted" {
  if (pct == null) return "muted";
  return pct > 0 ? "warn" : "pos";
}

const toneClass = { warn: "text-warn", pos: "text-pos", muted: "text-muted" } as const;

export function TrueCostCalculator() {
  const [assets, setAssets] = useState<Asset[]>(DEMO_ASSETS);
  const [isLive, setIsLive] = useState(false);
  const [asOf, setAsOf] = useState<string>(`Sample data — ${DATA_AS_OF}`);
  const [error, setError] = useState<string | undefined>();

  const [symbol, setSymbol] = useState(DEFAULT_SYMBOL);
  const [amount, setAmount] = useState(DEFAULT_AMOUNT);
  const [estimate, setEstimate] = useState<CostEstimate>(() =>
    computeEffectiveCost(getDemoAsset(DEFAULT_SYMBOL), DEFAULT_AMOUNT),
  );

  // The asset backing the current selection — for name, underlying and token program.
  const selected = useMemo(
    () => assets.find((a) => a.symbol === symbol) ?? assets[0],
    [assets, symbol],
  );

  // Load the asset universe once (powers the picker and the ranked table).
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const res = await fetchAssets();
      if (cancelled || res.data.length === 0) return;
      setAssets(res.data);
      setIsLive(!res.isDemo);
      setAsOf(res.isDemo ? `Sample data — ${DATA_AS_OF}` : `Live — updated ${new Date().toLocaleTimeString()}`);
      setError(res.error);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Re-estimate the headline result whenever the selection changes (debounced so
  // dragging the amount does not hammer the backend).
  useEffect(() => {
    const id = setTimeout(() => {
      void (async () => {
        const res = await fetchCostEstimate(symbol, amount);
        setEstimate(res.data);
        setError((prev) => res.error ?? prev);
      })();
    }, 220);
    return () => clearTimeout(id);
  }, [symbol, amount]);

  // The ranked table applies the same transparent model to every asset at the
  // current size — live asset data in, model impact out — sorted cheapest first.
  const ranked = useMemo(() => {
    // Assets with a known effective premium rank first (cheapest at top);
    // those without a reference (premium unavailable) fall to the bottom.
    const rank = (v: number | null) => (v == null ? Infinity : v);
    return assets
      .map((a) => ({ asset: a, est: computeEffectiveCost(a, amount) }))
      .sort((x, y) => rank(x.est.effectivePremiumPct) - rank(y.est.effectivePremiumPct));
  }, [assets, amount]);

  const extraPct =
    estimate.effectivePremiumPct != null && estimate.headlinePremiumPct != null
      ? estimate.effectivePremiumPct - estimate.headlinePremiumPct
      : null;

  return (
    <div className="space-y-20 sm:space-y-28">
      <section className="relative">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_1.08fr] lg:gap-14">
          {/* Input side */}
          <div className="max-w-xl">
            <h1 className="text-balance text-4xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-5xl">
              See what a tokenized stock really costs.
            </h1>
            <p className="mt-5 max-w-md text-pretty text-lg leading-relaxed text-muted">
              Price impact and fees push the real price above the headline premium.
            </p>

            <div className="mt-8 grid gap-5">
              <label className="block">
                <span className="mb-2 block text-sm text-faint">Buy</span>
                <div className="relative">
                  <select
                    value={symbol}
                    onChange={(e) => setSymbol(e.target.value)}
                    aria-label="Choose a tokenized asset"
                    className="h-12 w-full appearance-none rounded-xl border border-line-strong bg-card px-4 pr-10 font-medium text-ink transition-colors hover:border-accent/60 focus-visible:border-accent"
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
                <label className="block">
                  <span className="mb-2 block text-sm text-faint">for</span>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-mono text-faint">
                      $
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={amount.toLocaleString("en-US")}
                      onChange={(e) => {
                        const n = Number(e.target.value.replace(/[^0-9]/g, ""));
                        setAmount(Number.isFinite(n) && n > 0 ? n : 0);
                      }}
                      aria-label="Amount in US dollars"
                      className="h-12 w-full rounded-xl border border-line-strong bg-card pl-8 pr-4 font-mono font-semibold tabular-nums text-ink transition-colors hover:border-accent/60 focus-visible:border-accent"
                    />
                  </div>
                </label>
                <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Quick amounts">
                  {QUICK_AMOUNTS.map((amt) => {
                    const active = amount === amt;
                    return (
                      <button
                        key={amt}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setAmount(amt)}
                        className={cn(
                          "rounded-full border px-3.5 py-1.5 font-mono text-sm transition-colors",
                          active
                            ? "border-accent/50 bg-accent/10 text-accent"
                            : "border-line bg-card text-muted hover:border-line-strong hover:text-ink",
                        )}
                      >
                        {formatCompactUsd(amt)}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Result side */}
          <Card className="overflow-hidden" aria-live="polite">
            <div className="flex items-baseline justify-between gap-4 border-b border-line px-6 pb-5 pt-6">
              <div>
                <div className="text-sm text-faint">You pay</div>
                <div className="mt-1 font-mono text-[1.4rem] font-semibold tabular-nums text-ink">
                  {formatUsd(estimate.avgExecutionPrice)}{" "}
                  <span className="text-sm text-faint">/ share</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm text-faint">
                  {selected?.underlyingSymbol ?? estimate.symbol} right now
                </div>
                <div className="mt-1 font-mono text-[1.4rem] font-semibold tabular-nums text-muted">
                  {formatUsd(estimate.referencePrice)}
                </div>
              </div>
            </div>

            <div className="px-6 py-7 text-center">
              <div
                className={cn(
                  "font-mono text-5xl font-semibold leading-none tabular-nums sm:text-6xl",
                  toneClass[premiumTone(estimate.effectivePremiumPct)],
                )}
              >
                {formatSignedPct(estimate.effectivePremiumPct)}
              </div>
              {estimate.effectivePremiumPct == null ? (
                <p className="mt-3 text-muted">
                  Premium unavailable — no equity reference for {estimate.symbol} right now.
                  Execution cost below is still live.
                </p>
              ) : (
                <p className="mt-3 text-muted">
                  over the real stock.{" "}
                  {extraPct != null && (
                    <>
                      That is{" "}
                      <span className="font-medium text-neg">{formatSignedPct(extraPct)}</span> more
                      than the screen premium.
                    </>
                  )}
                </p>
              )}
            </div>

            <dl className="px-6 pb-2">
              <Row label="Headline premium" value={formatSignedPct(estimate.headlinePremiumPct)} />
              <Row
                label={`Price impact (at ${formatCompactUsd(estimate.notionalUsd)})`}
                value={formatSignedPct(estimate.priceImpactPct)}
              />
              <Row label="Fees & spread" value={formatSignedPct(estimate.feesPct)} />
              <Row
                label="Effective premium"
                value={formatSignedPct(estimate.effectivePremiumPct)}
                total
              />
            </dl>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line px-6 pb-5 pt-4 text-xs text-faint">
              {estimate.source === "jupiter" ? (
                <StatusDot tone="teal" pulse label="Live Jupiter route" />
              ) : (
                <span className="inline-flex items-center gap-1.5">
                  <Badge tone="neutral">Modelled estimate</Badge>
                </span>
              )}
              <span>{selected?.tokenProgram ?? "Token-2022"}</span>
              <span>Pool liquidity {formatCompactUsd(estimate.poolLiquidityUsd)}</span>
            </div>
          </Card>
        </div>

        {error && (
          <p className="mt-6 rounded-lg border border-warn/30 bg-warn/10 px-4 py-3 text-sm text-warn">
            Live data unavailable ({error}); showing sample data.
          </p>
        )}
      </section>

      {/* Buy at the true cost — non-custodial via Jupiter */}
      <section className="flex flex-col items-start gap-3">
        <div>
          <h2 className="text-xl font-semibold text-ink">Buy it at this price</h2>
          <p className="mt-1 text-muted">
            Execute the trade on the deepest Solana route, straight from here. Your wallet signs —
            Parity never holds your funds.
          </p>
        </div>
        <BuyButton symbol={symbol} amountUsd={amount} />
      </section>

      {/* Ranked table */}
      <section>
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-balance text-3xl font-semibold tracking-tight text-ink">
              Every xStock, by what it really costs today
            </h2>
            <p className="mt-2 text-pretty text-muted">
              Effective premium at {formatCompactUsd(amount)}, cheapest to buy at the top. The gap
              is what the headline price hides.
            </p>
          </div>
          {isLive ? (
            <StatusDot tone="pos" pulse label="Live" />
          ) : (
            <Badge tone="warn">{asOf}</Badge>
          )}
        </div>

        <Card className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse">
            <thead>
              <tr className="text-sm text-faint">
                <th scope="col" className="px-5 py-3.5 text-left font-medium">
                  Asset
                </th>
                <th scope="col" className="px-5 py-3.5 text-right font-medium">
                  Headline premium
                </th>
                <th scope="col" className="px-5 py-3.5 text-right font-medium">
                  Effective premium
                </th>
                <th scope="col" className="px-5 py-3.5 text-right font-medium">
                  Hidden gap
                </th>
                <th scope="col" className="px-5 py-3.5 text-right font-medium">
                  24h
                </th>
              </tr>
            </thead>
            <tbody>
              {ranked.map(({ asset, est }) => {
                const gap =
                  est.effectivePremiumPct != null && est.headlinePremiumPct != null
                    ? est.effectivePremiumPct - est.headlinePremiumPct
                    : null;
                const isSel = asset.symbol === symbol;
                return (
                  <tr
                    key={asset.symbol}
                    onClick={() => setSymbol(asset.symbol)}
                    className={cn(
                      "cursor-pointer border-t border-line transition-colors hover:bg-card-raised",
                      isSel && "bg-card-raised",
                    )}
                  >
                    <td className="px-5 py-4 text-left">
                      <div className="font-medium text-ink">{asset.symbol}</div>
                      <div className="text-xs text-faint">{asset.name}</div>
                    </td>
                    <td className="px-5 py-4 text-right font-mono tabular-nums text-muted">
                      {formatSignedPct(est.headlinePremiumPct)}
                    </td>
                    <td
                      className={cn(
                        "px-5 py-4 text-right font-mono font-medium tabular-nums",
                        toneClass[premiumTone(est.effectivePremiumPct)],
                      )}
                    >
                      {formatSignedPct(est.effectivePremiumPct)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      {gap != null ? (
                        <span className="inline-block rounded-full bg-neg/10 px-2.5 py-1 font-mono text-xs text-neg">
                          {formatSignedPct(gap)}
                        </span>
                      ) : (
                        <span className="text-xs text-faint">—</span>
                      )}
                    </td>
                    <td
                      className={cn(
                        "px-5 py-4 text-right font-mono tabular-nums",
                        asset.change24hPct >= 0 ? "text-pos" : "text-neg",
                      )}
                    >
                      {formatSignedPct(asset.change24hPct)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      </section>

      {selected?.mint && (
        <section>
          <TokenSafety mint={selected.mint} symbol={selected.symbol} name={selected.name} />
        </section>
      )}

      <AlertSignup symbol={symbol} notionalUsd={amount} />
    </div>
  );
}

function Row({ label, value, total }: { label: string; value: string; total?: boolean }) {
  return (
    <div
      className={cn(
        "flex items-center justify-between border-t border-line py-3 text-[0.95rem] first:border-t-0",
        total && "mt-0.5 border-t-line-strong pb-4 pt-3.5",
      )}
    >
      <dt className={cn("text-muted", total && "font-medium text-ink")}>{label}</dt>
      <dd
        className={cn(
          "font-mono tabular-nums",
          total ? "text-[1.05rem] font-semibold text-warn" : "text-ink",
        )}
      >
        {value}
      </dd>
    </div>
  );
}

type AlertState =
  | { kind: "idle" }
  | { kind: "saving" }
  | { kind: "saved"; message: string }
  | { kind: "error"; message: string };

/**
 * Alerts the user when an asset's true cost at their size crosses +1%. The alert
 * is stored by the backend (POST /alerts); email delivery is the one piece still
 * on the roadmap, so the confirmation says so rather than over-promising.
 */
function AlertSignup({ symbol, notionalUsd }: { symbol: string; notionalUsd: number }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<AlertState>({ kind: "idle" });
  const inputRef = useRef<HTMLInputElement>(null);

  const submit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!email.includes("@")) {
        inputRef.current?.focus();
        return;
      }
      setState({ kind: "saving" });
      const res = await createAlert({
        email,
        symbol,
        notionalUsd,
        thresholdPct: 1,
        direction: "below",
      });
      if (res.error) {
        setState({ kind: "error", message: res.error });
        return;
      }
      setEmail("");
      setState({
        kind: "saved",
        message: res.isDemo
          ? `Preview only — alerts aren't connected in this environment, so nothing was stored.`
          : `Saved. We'll watch ${symbol}'s true cost at ${formatCompactUsd(notionalUsd)} and flag it under +1%. Email delivery is coming soon.`,
      });
    },
    [email, symbol, notionalUsd],
  );

  const saving = state.kind === "saving";

  return (
    <section>
      <Card className="grid grid-cols-1 items-center gap-6 bg-panel p-7 sm:grid-cols-[1fr_auto] sm:gap-8">
        <div>
          <h2 className="text-xl font-semibold text-ink">
            Get told when the price is actually fair.
          </h2>
          <p className="mt-1.5 text-muted">
            {state.kind === "saved"
              ? state.message
              : `Leave your email and we will tell you when ${symbol}'s true cost at ${formatCompactUsd(notionalUsd)} drops under +1%, not just its headline price.`}
          </p>
          {state.kind === "error" && (
            <p className="mt-2 text-sm text-neg">Could not save your alert: {state.message}</p>
          )}
        </div>
        <form onSubmit={submit} className="flex flex-wrap gap-2.5">
          <input
            ref={inputRef}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@email.com"
            aria-label="Your email"
            disabled={saving}
            className="h-12 min-w-[14rem] flex-1 rounded-xl border border-line-strong bg-card px-4 text-ink placeholder:text-faint transition-colors hover:border-accent/60 focus-visible:border-accent disabled:opacity-60"
          />
          <Button type="submit" size="lg" disabled={saving}>
            {saving ? "Saving…" : "Notify me"}
          </Button>
        </form>
      </Card>
    </section>
  );
}
