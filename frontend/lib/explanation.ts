import type { Asset, Explanation, Signal } from "./types";

/**
 * Client-side fallback mirroring the backend explanation logic, used when no
 * backend is configured. Call it off the render path (it reads Date.now()).
 */
export function computeExplanation(asset: Asset): Explanation {
  const statusWord: Record<string, string> = {
    closed: "closed",
    pre_market: "in pre-market",
    after_hours: "in after-hours",
  };
  const signals: Signal[] = [];

  if (asset.marketStatus !== "open") {
    signals.push({
      code: "market_closed",
      tone: "info",
      title: `Underlying market ${statusWord[asset.marketStatus] ?? "closed"}`,
      detail:
        "The reference equity market is not in a regular session; the token keeps trading, so the reference may be a prior-session price.",
    });
  } else if (asset.referenceAsOf) {
    const ageMin = (Date.now() - Date.parse(asset.referenceAsOf)) / 60_000;
    if (Number.isFinite(ageMin) && ageMin > 15) {
      signals.push({
        code: "stale_reference",
        tone: "warn",
        title: "Reference price may be stale",
        detail: `The equity reference last updated about ${Math.round(ageMin)} minutes ago.`,
      });
    }
  }

  if (asset.liquidityUsd < 300_000) {
    signals.push({
      code: "low_liquidity",
      tone: "warn",
      title: "Limited liquidity",
      detail:
        "Pool liquidity is limited, so larger trades can see material price impact. Check the effective cost at your size.",
    });
  }

  if (asset.premiumPct != null && Math.abs(asset.premiumPct) >= 2) {
    const isPrem = asset.premiumPct > 0;
    signals.push({
      code: "notable_premium",
      tone: "info",
      title: isPrem ? "Trading at a notable premium" : "Trading at a notable discount",
      detail: `The token is ${asset.premiumPct > 0 ? "+" : ""}${asset.premiumPct.toFixed(2)}% versus its reference right now. This is the current gap, not a historical comparison.`,
    });
  }

  if (signals.length === 0) {
    signals.push({
      code: "none",
      tone: "info",
      title: "No notable conditions",
      detail: "No notable conditions were detected from the data currently available.",
    });
  }

  return {
    symbol: asset.symbol,
    signals,
    limitations: [
      "Recent-trade and multi-pool divergence signals are not yet available.",
      "Unusual-versus-typical context needs stored premium history (coming with persistence).",
    ],
    asOf: new Date().toISOString(),
  };
}
