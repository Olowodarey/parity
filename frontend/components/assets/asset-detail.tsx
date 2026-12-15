"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, ArrowRight, Check, Info } from "lucide-react";
import { Card } from "@/components/shared/card";
import { Badge, DemoBadge, StatusDot } from "@/components/shared/badge";
import { Tooltip } from "@/components/shared/tooltip";
import { AnimatedNumber } from "@/components/shared/animated-number";
import { AreaChart } from "@/components/charts/area-chart";
import { AssetAvatar } from "@/components/markets/asset-avatar";
import { BuyButton } from "@/components/swap/buy-button";
import { BlinkLink } from "@/components/swap/blink-link";
import {
  fetchAsset,
  fetchCorporateAction,
  fetchCostEstimate,
  fetchExplanation,
  fetchHistorical,
  fetchSolanaAsset,
} from "@/lib/api-client";
import { DATA_AS_OF, DEMO_ASSETS, computeEffectiveCost } from "@/lib/mock-data";
import {
  MARKET_STATUS_LABEL,
  formatCompactUsd,
  formatPct,
  formatSignedPct,
  formatUsd,
  shortAddress,
} from "@/lib/format";
import { cn } from "@/lib/cn";
import type {
  Asset,
  CorporateAction,
  CostEstimate,
  Explanation,
  Historical,
  ReconciliationStatus,
  SolanaAsset,
} from "@/lib/types";

const PRESETS = [500, 2500, 10000, 20000];

const RECON: Record<ReconciliationStatus, { label: string; tone: "pos" | "warn" | "neutral" }> = {
  consistent: { label: "Consistent", tone: "pos" },
  attention: { label: "Attention needed", tone: "warn" },
  unavailable: { label: "Unavailable", tone: "neutral" },
};

function signClass(pct: number | null) {
  if (pct == null) return "text-muted";
  return pct > 0 ? "text-pos" : pct < 0 ? "text-neg" : "text-muted";
}
function premiumTone(pct: number | null) {
  if (pct == null) return "accent";
  return pct > 0 ? "pos" : pct < 0 ? "neg" : "accent";
}
function statusTone(s: Asset["marketStatus"]) {
  return s === "open" ? "pos" : s === "closed" ? "warn" : "accent";
}

export function AssetDetail({ symbol }: { symbol: string }) {
  const known = useMemo(
    () => DEMO_ASSETS.find((a) => a.symbol.toLowerCase() === symbol.toLowerCase()),
    [symbol],
  );

  const [asset, setAsset] = useState<Asset | null>(known ?? null);
  const [corp, setCorp] = useState<CorporateAction | null>(null);
  const [solana, setSolana] = useState<SolanaAsset | null>(null);
  const [explanation, setExplanation] = useState<Explanation | null>(null);
  const [historical, setHistorical] = useState<Historical | null>(null);
  const [isLive, setIsLive] = useState(false);
  const [notional, setNotional] = useState(2500);
  const [quote, setQuote] = useState<CostEstimate | null>(null);
  const [loading, setLoading] = useState(!known);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      setLoading(true);
      setNotFound(false);
      // Fetch the asset by symbol — the backend knows the full discovered
      // universe, not just the bundled demo set.
      const a = await fetchAsset(symbol);
      if (cancelled) return;
      const matched =
        !!a.data && a.data.symbol.toLowerCase() === symbol.toLowerCase();
      // Unknown symbol: a live miss returns a demo asset whose symbol won't
      // match, and it isn't in the seed either -> genuinely not supported.
      if (!matched && !known) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      const resolved = matched ? a.data : (known ?? a.data);
      if (resolved) setAsset(resolved);
      setIsLive(!a.isDemo && matched);
      const mint = resolved?.mint ?? known?.mint;
      const [c, s, e, h] = await Promise.all([
        fetchCorporateAction(symbol),
        mint ? fetchSolanaAsset(mint) : Promise.resolve({ data: null }),
        fetchExplanation(symbol),
        fetchHistorical(symbol),
      ]);
      if (cancelled) return;
      setCorp(c.data);
      setSolana(s.data);
      setExplanation(e.data);
      setHistorical(h.data);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [symbol, known]);

  // Debounced real cost quote from the backend (Jupiter). The local model below
  // gives instant slider feedback until the matching quote arrives.
  useEffect(() => {
    if (!asset) return;
    let cancelled = false;
    const sym = asset.symbol;
    const t = setTimeout(() => {
      void fetchCostEstimate(sym, notional).then((env) => {
        if (!cancelled) setQuote(env.data);
      });
    }, 450);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [asset, notional]);

  if (notFound) {
    return (
      <div className="py-20 text-center">
        <p className="text-lg text-ink">“{symbol}” isn’t a supported asset.</p>
        <Link href="/markets" className="mt-4 inline-flex items-center gap-1.5 text-accent hover:text-ink">
          <ArrowLeft className="size-4" aria-hidden />
          Back to markets
        </Link>
      </div>
    );
  }

  if (!asset) {
    return (
      <div className="py-20 text-center text-muted">
        {loading ? `Loading ${symbol}…` : `“${symbol}” isn’t available right now.`}
      </div>
    );
  }

  const localEst = computeEffectiveCost(asset, notional);
  const est = quote && quote.notionalUsd === notional ? quote : localEst;
  const isDiscount = (asset.premiumPct ?? 0) < 0;

  return (
    <div className="space-y-8">
      <Link href="/markets" className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden />
        Back to markets
      </Link>

      {/* Header */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <AssetAvatar src={asset.logoUrl} symbol={asset.symbol} size={40} />
            <h1 className="font-mono text-3xl font-semibold tracking-tight text-ink">{asset.symbol}</h1>
            {isLive ? <StatusDot tone="pos" pulse label="Live" /> : <DemoBadge />}
          </div>
          <p className="mt-1 text-muted">{asset.name}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge tone="neutral">{asset.underlyingSymbol}</Badge>
            <Badge tone="neutral">{asset.issuer}</Badge>
            <Badge tone="neutral">{asset.chain}</Badge>
            <Badge tone="neutral">{asset.tokenProgram}</Badge>
          </div>
        </div>
        <div className="sm:text-right">
          <div className="nums text-3xl font-semibold tracking-tight text-ink">{formatUsd(asset.tokenPrice)}</div>
          <div className="nums mt-1 text-sm text-faint">reference {formatUsd(asset.referencePrice)}</div>
          <div className="mt-2 flex items-center gap-2 sm:justify-end">
            <span className={cn("nums text-sm font-medium", signClass(asset.premiumPct))}>
              {formatSignedPct(asset.premiumPct)} {isDiscount ? "discount" : "premium"}
            </span>
            <StatusDot tone={statusTone(asset.marketStatus)} label={MARKET_STATUS_LABEL[asset.marketStatus] ?? ""} />
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        {/* Main column */}
        <div className="space-y-5">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-medium text-muted">Price history</h2>
              <span className="text-xs text-faint">
                {historical ? `${historical.points.length}d · ` : ""}
                {isLive ? "Live" : "Sample"}
              </span>
            </div>
            <div className="mt-4">
              <AreaChart
                id="detail-price"
                values={historical?.points.length ? historical.points.map((p) => p.close) : asset.spark}
                points={historical?.points.length ? historical.points : undefined}
                tone={premiumTone(asset.premiumPct)}
                height={200}
                ariaLabel={`${asset.symbol} price history`}
              />
            </div>
            {historical && (
              <dl className="mt-4 grid grid-cols-3 gap-4 border-t border-line pt-4">
                <Metric label="Low" value={formatUsd(historical.low)} />
                <Metric label="Average" value={formatUsd(historical.avg)} />
                <Metric label="High" value={formatUsd(historical.high)} />
              </dl>
            )}
            {historical?.premiumBand ? (
              <div className="mt-5 border-t border-line pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted">Premium fair-value band</span>
                  <span className="text-xs text-faint">{historical.premiumBand.count} snapshots</span>
                </div>
                <dl className="mt-3 grid grid-cols-3 gap-4">
                  <Metric label="P10" value={formatSignedPct(historical.premiumBand.p10)} />
                  <Metric label="Median" value={formatSignedPct(historical.premiumBand.p50)} />
                  <Metric label="P90" value={formatSignedPct(historical.premiumBand.p90)} />
                </dl>
                <p className="mt-3 text-xs text-faint">
                  Current {formatSignedPct(asset.premiumPct)} against a typical{" "}
                  {formatSignedPct(historical.premiumBand.p10)} to{" "}
                  {formatSignedPct(historical.premiumBand.p90)} range. Descriptive, not predictive.
                </p>
              </div>
            ) : (
              <p className="mt-4 text-xs text-faint">
                Token price history. The premium fair-value band (percentile of premium vs
                reference over time) appears once the snapshot scheduler has accrued enough history.
              </p>
            )}
          </Card>

          {/* Plain-language explanation */}
          <Card className="p-6">
            <h2 className="text-sm font-medium text-muted">What this means</h2>
            {explanation ? (
              <>
                <ul className="mt-4 space-y-3.5">
                  {explanation.signals.map((s) => (
                    <li key={s.code} className="flex gap-3">
                      <span className={cn("mt-0.5 shrink-0", s.tone === "warn" ? "text-warn" : "text-accent")}>
                        {s.tone === "warn" ? (
                          <AlertTriangle className="size-4" aria-hidden />
                        ) : (
                          <Info className="size-4" aria-hidden />
                        )}
                      </span>
                      <div>
                        <div className="text-sm font-medium text-ink">{s.title}</div>
                        <div className="text-sm leading-relaxed text-muted">{s.detail}</div>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 space-y-1 border-t border-line pt-3">
                  {explanation.limitations.map((l) => (
                    <p key={l} className="text-xs text-faint">{l}</p>
                  ))}
                </div>
              </>
            ) : (
              <p className="mt-4 text-sm text-faint">Analysing conditions…</p>
            )}
          </Card>

          {/* Metrics */}
          <Card className="p-6">
            <h2 className="text-sm font-medium text-muted">Key metrics</h2>
            <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
              <Metric label="Token price" value={formatUsd(asset.tokenPrice)} />
              <Metric label="Reference price" value={formatUsd(asset.referencePrice)} />
              <Metric label="Premium" value={formatSignedPct(asset.premiumPct)} valueClass={signClass(asset.premiumPct)} />
              <Metric label="24h change" value={formatSignedPct(asset.change24hPct)} valueClass={signClass(asset.change24hPct)} />
              <Metric label="Liquidity" value={formatCompactUsd(asset.liquidityUsd)} />
              <Metric label="24h volume" value={formatCompactUsd(asset.volume24hUsd)} />
            </dl>
          </Card>

          {/* Effective cost simulator */}
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-medium text-muted">Effective cost simulator</h2>
              <Badge tone={est.source === "jupiter" ? "accent" : "neutral"}>
                {est.source === "jupiter" ? "Live via Jupiter" : "Model estimate"}
              </Badge>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <label htmlFor="notional" className="text-sm text-muted">Transaction size</label>
              <output htmlFor="notional" className="nums text-base font-semibold text-ink">{formatUsd(notional)}</output>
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
                    p === notional ? "border-accent/50 bg-accent/10 text-accent" : "border-line text-muted hover:text-ink",
                  )}
                >
                  {formatCompactUsd(p)}
                </button>
              ))}
            </div>
            <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-line pt-5 sm:grid-cols-3">
              <Metric label="Headline premium" value={formatSignedPct(est.headlinePremiumPct)} valueClass={signClass(est.headlinePremiumPct)} />
              <Metric
                label="Price impact"
                hint="How much your own trade moves the price, based on pool liquidity."
                value={<AnimatedNumber value={est.priceImpactPct} format={(n) => formatPct(n)} />}
              />
              <Metric label="Fees" value={formatPct(est.feesPct)} />
              <Metric label="Avg execution" value={<AnimatedNumber value={est.avgExecutionPrice} format={(n) => formatUsd(n)} />} />
              <Metric
                label="Effective premium"
                value={
                  est.effectivePremiumPct == null ? (
                    formatSignedPct(null)
                  ) : (
                    <AnimatedNumber value={est.effectivePremiumPct} format={(n) => formatSignedPct(n)} />
                  )
                }
                valueClass={signClass(est.effectivePremiumPct)}
              />
            </dl>
            <p className="mt-4 text-xs text-faint">
              {est.source === "jupiter"
                ? "Estimated from a live Jupiter route quote — not a guaranteed execution."
                : "A model estimate for illustration — not a guaranteed execution quote."}
            </p>
          </Card>

          {/* Buy at the simulated size — a bare section, not a card: BuyButton
              renders its own card in review/done, so nesting would double up. */}
          <div className="border-t border-line pt-6">
            <h2 className="text-sm font-medium text-muted">Buy {asset.symbol}</h2>
            <p className="mt-1 text-xs text-faint">
              Execute at {formatUsd(notional)} on the deepest Solana route. Your wallet signs —
              Parity never holds your funds.
            </p>
            <div className="mt-4">
              <BuyButton symbol={asset.symbol} amountUsd={notional} />
            </div>
            <div className="mt-3">
              <BlinkLink symbol={asset.symbol} />
            </div>
          </div>
        </div>

        {/* Side column */}
        <div className="space-y-5">
          {/* Solana on-chain */}
          <Card className="p-6">
            <h2 className="text-sm font-medium text-muted">On-chain (Solana)</h2>
            {solana ? (
              <>
                <dl className="mt-4 space-y-3 text-sm">
                  <Row label="Mint">
                    <span className="font-mono" title={solana.mint}>{shortAddress(solana.mint)}</span>
                  </Row>
                  <Row label="Program">{solana.program}</Row>
                  <Row label="Decimals">{solana.decimals}</Row>
                  <Row label="Scaled UI multiplier">
                    <span className="nums">{solana.scaledUiMultiplier}</span>
                  </Row>
                </dl>
                {solana.extensions.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {solana.extensions.map((e) => (
                      <Badge key={e} tone="neutral">{e}</Badge>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <p className="mt-4 text-sm text-faint">Reading on-chain metadata…</p>
            )}
          </Card>

          {/* Asset integrity / health */}
          {solana && (
            <Card className="p-6">
              <h2 className="text-sm font-medium text-muted">Asset integrity</h2>
              <ul className="mt-4">
                {integrityControls(solana).map((c) => (
                  <li
                    key={c.label}
                    className="flex items-start justify-between gap-4 border-b border-line/70 py-2.5 last:border-0"
                  >
                    <span className="text-sm text-muted">{c.label}</span>
                    <span
                      className={cn(
                        "text-right text-sm",
                        c.tone === "warn" ? "text-warn" : c.tone === "pos" ? "text-pos" : "text-muted",
                      )}
                    >
                      {c.note}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-faint">
                On-chain token controls common to compliant issuers — not proof of backing, solvency
                or redemption rights.
              </p>
            </Card>
          )}

          {/* Corporate action reconciliation */}
          <Card className="p-6">
            <h2 className="text-sm font-medium text-muted">Corporate-action reconciliation</h2>
            {corp ? (
              <>
                <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                  <div className="rounded-lg border border-line bg-panel/60 p-3 text-center">
                    <div className="text-xs text-faint">Issuer</div>
                    <div className="nums mt-1 font-semibold text-ink">{corp.issuerMultiplier}</div>
                  </div>
                  <span
                    className={cn(
                      "grid size-8 place-items-center rounded-full border text-sm font-semibold",
                      corp.status === "consistent" ? "border-pos/40 bg-pos/10 text-pos" : "border-warn/40 bg-warn/10 text-warn",
                    )}
                    aria-hidden
                  >
                    =
                  </span>
                  <div className="rounded-lg border border-line bg-panel/60 p-3 text-center">
                    <div className="text-xs text-faint">On-chain</div>
                    <div className="nums mt-1 font-semibold text-ink">{corp.onchainMultiplier}</div>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between rounded-lg border border-line px-4 py-2.5">
                  <span className="text-sm text-muted">Reconciliation</span>
                  <Badge tone={RECON[corp.status].tone}>{RECON[corp.status].label}</Badge>
                </div>
                <ol className="mt-5">
                  {corp.events.map((ev, i) => {
                    const last = i === corp.events.length - 1;
                    return (
                      <li key={ev.label} className="relative grid grid-cols-[auto_1fr] gap-3 pb-4 last:pb-0">
                        {!last && <span aria-hidden className="absolute left-[9px] top-5 h-full w-px bg-line" />}
                        <span
                          className={cn(
                            "relative z-10 grid size-5 place-items-center rounded-full border",
                            ev.state === "active"
                              ? "border-accent bg-accent/15 text-accent"
                              : ev.state === "done"
                                ? "border-pos/40 bg-pos/10 text-pos"
                                : "border-line bg-card text-faint",
                          )}
                        >
                          {ev.state === "pending" ? <span className="size-1 rounded-full bg-faint" /> : <Check className="size-3" aria-hidden />}
                        </span>
                        <div>
                          <div className="text-sm text-ink">{ev.label}</div>
                          <div className="nums text-xs text-faint">{ev.at}</div>
                        </div>
                      </li>
                    );
                  })}
                </ol>
                <p className="mt-2 text-xs text-faint">Metadata consistency does not establish legal ownership or full backing.</p>
                {corp.changeLog.length > 0 && (
                  <div className="mt-4 border-t border-line pt-3">
                    <p className="text-xs font-medium text-muted">Recent observations</p>
                    <ul className="mt-2 space-y-1.5">
                      {corp.changeLog.map((o, i) => (
                        <li key={i} className="flex items-center justify-between gap-3 text-xs">
                          <span className="nums text-faint">{o.at.slice(0, 10)}</span>
                          <span className="nums text-muted">×{o.onchainMultiplier}</span>
                          <span
                            className={cn(
                              o.status === "consistent"
                                ? "text-pos"
                                : o.status === "attention"
                                  ? "text-warn"
                                  : "text-faint",
                            )}
                          >
                            {o.status}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            ) : (
              <p className="mt-4 text-sm text-faint">Reconciling issuer and on-chain values…</p>
            )}
            <Link href="/methodology" className="mt-4 inline-flex items-center gap-1.5 text-sm text-accent hover:text-ink">
              How this is calculated
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </Card>
        </div>
      </div>

      {/* Data freshness + sources */}
      <p className="border-t border-line pt-6 text-xs leading-relaxed text-faint">
        {isLive
          ? "Live data. Price, liquidity and on-chain pools from the CoinGecko API; Token-2022 metadata and authorities read from Solana RPC. Figures refresh on load and can lag the chain; cost estimates are not guaranteed execution."
          : `Sample data for illustration — ${DATA_AS_OF}. Live figures come from the CoinGecko API and Solana RPC when the backend is connected.`}
      </p>
    </div>
  );
}

function Metric({
  label,
  value,
  valueClass,
  hint,
}: {
  label: string;
  value: React.ReactNode;
  valueClass?: string;
  hint?: string;
}) {
  return (
    <div>
      <dt className="text-xs text-faint">{hint ? <Tooltip content={hint}>{label}</Tooltip> : label}</dt>
      <dd className={cn("nums mt-1 text-base font-medium text-ink", valueClass)}>{value}</dd>
    </div>
  );
}

function integrityControls(s: SolanaAsset) {
  const has = (name: string) => s.extensions.includes(name);
  return [
    { label: "Mint authority", note: s.mintAuthority ? "Set — new supply can be minted" : "Revoked — supply fixed", tone: s.mintAuthority ? "warn" : "pos" },
    { label: "Freeze authority", note: s.freezeAuthority ? "Set — accounts can be frozen" : "None", tone: s.freezeAuthority ? "warn" : "pos" },
    { label: "Permanent delegate", note: has("Permanent Delegate") ? "Present — a delegate can move tokens" : "None", tone: has("Permanent Delegate") ? "warn" : "pos" },
    { label: "Transfer hook", note: has("Transfer Hook") ? "Present — transfers run issuer logic" : "None", tone: has("Transfer Hook") ? "warn" : "info" },
    { label: "Pausable", note: has("Pausable") ? "Present — transfers can be paused" : "None", tone: has("Pausable") ? "warn" : "info" },
    { label: "Default account state", note: has("Default Account State") ? "Present — new accounts may need issuer action" : "Open", tone: "info" },
  ];
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="text-ink">{children}</dd>
    </div>
  );
}
