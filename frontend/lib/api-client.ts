import {
  ArbScanSchema,
  AssetSchema,
  CorporateActionSchema,
  CostEstimateSchema,
  ExplanationSchema,
  HistoricalSchema,
  OverviewSchema,
  PriceAlertSchema,
  PortfolioSchema,
  SolanaAssetSchema,
  SwapBuildSchema,
  TickerItemSchema,
  TokenIntelSchema,
  VenueComparisonSchema,
  type CreateAlert,
  type DataEnvelope,
  type PriceAlert,
  type SwapBuild,
} from "./types";
import {
  DATA_AS_OF,
  DEMO_ASSETS,
  DEMO_CORPORATE_ACTION,
  DEMO_OVERVIEW,
  DEMO_SOLANA_ASSET,
  DEMO_TICKER,
  computeEffectiveCost,
  demoArbScan,
  demoHistory,
  demoPortfolio,
  demoTokenIntel,
  demoVenues,
  getDemoAsset,
} from "./mock-data";
import { computeExplanation } from "./explanation";
import { z } from "zod";

/**
 * Typed client that is the single integration point for the Parity backend.
 *
 * Today the backend (apps `backend/`, NestJS) exposes no market endpoints, so
 * every call resolves to bundled sample data with `isDemo: true`. When real
 * routes exist, set NEXT_PUBLIC_API_URL and these functions will fetch, then
 * validate the response with the Zod schemas in ./types before returning it.
 * Any network/validation failure falls back to sample data and records `error`
 * — the UI never shows fabricated values as if they were live.
 *
 * Proposed endpoint contracts (adapt to the real routes when they land):
 *   GET /market/assets           -> Asset[]
 *   GET /market/ticker           -> TickerItem[]
 *   GET /premium/:symbol         -> Asset
 *   GET /effective-cost/estimate -> CostEstimate
 *   GET /corporate-actions/:sym  -> CorporateAction
 *   GET /solana/asset/:mint      -> SolanaAsset
 */

/**
 * Normalize the configured API base: trim, drop trailing slashes, and prepend
 * https:// when the protocol is missing — otherwise the browser treats the
 * value as a relative path and requests hit the frontend's own origin (404).
 */
function normalizeApiBase(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  let url = raw.trim().replace(/\/+$/, "");
  if (url && !/^https?:\/\//i.test(url)) url = `https://${url}`;
  return url || undefined;
}

const API_BASE = normalizeApiBase(process.env.NEXT_PUBLIC_API_URL);

function demo<T>(data: T, error?: string): DataEnvelope<T> {
  return { data, isDemo: true, asOf: DATA_AS_OF, error };
}

async function live<T>(path: string, schema: z.ZodType<T>): Promise<DataEnvelope<T>> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { accept: "application/json" },
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  const json: unknown = await res.json();
  return { data: schema.parse(json), isDemo: false, asOf: "live" };
}

export async function fetchAssets() {
  if (!API_BASE) return demo(DEMO_ASSETS);
  try {
    return await live("/market/assets", z.array(AssetSchema));
  } catch (e) {
    return demo(DEMO_ASSETS, e instanceof Error ? e.message : "request failed");
  }
}

export async function fetchOverview() {
  if (!API_BASE) return demo(DEMO_OVERVIEW);
  try {
    return await live("/market/overview", OverviewSchema);
  } catch (e) {
    return demo(DEMO_OVERVIEW, e instanceof Error ? e.message : "request failed");
  }
}

export async function fetchTicker() {
  if (!API_BASE) return demo(DEMO_TICKER);
  try {
    return await live("/market/ticker", z.array(TickerItemSchema));
  } catch (e) {
    return demo(DEMO_TICKER, e instanceof Error ? e.message : "request failed");
  }
}

export async function fetchAsset(symbol: string) {
  if (!API_BASE) return demo(getDemoAsset(symbol));
  try {
    return await live(`/premium/${symbol}`, AssetSchema);
  } catch (e) {
    return demo(getDemoAsset(symbol), e instanceof Error ? e.message : "request failed");
  }
}

export async function fetchCostEstimate(symbol: string, notionalUsd: number) {
  if (!API_BASE) return demo(computeEffectiveCost(getDemoAsset(symbol), notionalUsd));
  try {
    const params = new URLSearchParams({ symbol, notional: String(notionalUsd) });
    return await live(`/effective-cost/estimate?${params}`, CostEstimateSchema);
  } catch (e) {
    return demo(
      computeEffectiveCost(getDemoAsset(symbol), notionalUsd),
      e instanceof Error ? e.message : "request failed",
    );
  }
}

export async function fetchCorporateAction(symbol: string) {
  if (!API_BASE) return demo(DEMO_CORPORATE_ACTION);
  try {
    return await live(`/corporate-actions/${symbol}`, CorporateActionSchema);
  } catch (e) {
    return demo(DEMO_CORPORATE_ACTION, e instanceof Error ? e.message : "request failed");
  }
}

export async function fetchHistorical(symbol: string) {
  if (!API_BASE) return demo(demoHistory(getDemoAsset(symbol)));
  try {
    return await live(`/historical/${symbol}`, HistoricalSchema);
  } catch (e) {
    return demo(demoHistory(getDemoAsset(symbol)), e instanceof Error ? e.message : "request failed");
  }
}

export async function fetchExplanation(symbol: string) {
  if (!API_BASE) return demo(computeExplanation(getDemoAsset(symbol)));
  try {
    return await live(`/explanation/${symbol}`, ExplanationSchema);
  } catch (e) {
    return demo(
      computeExplanation(getDemoAsset(symbol)),
      e instanceof Error ? e.message : "request failed",
    );
  }
}

/**
 * Create a price alert. Unlike the read endpoints there is no sample fallback:
 * without a backend the alert cannot be stored, so this returns `data: null`
 * with `isDemo: true` (a preview) rather than pretending it was saved. A live
 * failure surfaces the backend's message (e.g. 503 when persistence is off).
 */
export async function createAlert(
  input: CreateAlert,
): Promise<DataEnvelope<PriceAlert | null>> {
  if (!API_BASE) return { data: null, isDemo: true, asOf: DATA_AS_OF };
  try {
    const res = await fetch(`${API_BASE}/alerts`, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify(input),
    });
    if (!res.ok) {
      const body: unknown = await res.json().catch(() => null);
      const msg =
        body && typeof body === "object" && "message" in body && typeof body.message === "string"
          ? body.message
          : `${res.status} ${res.statusText}`;
      throw new Error(msg);
    }
    const json: unknown = await res.json();
    return { data: PriceAlertSchema.parse(json), isDemo: false, asOf: "live" };
  } catch (e) {
    return {
      data: null,
      isDemo: false,
      asOf: "live",
      error: e instanceof Error ? e.message : "request failed",
    };
  }
}

/**
 * A connected wallet's tokenized-stock positions. With a backend it reads the
 * wallet's real on-chain balances; without one it returns a clearly-flagged
 * sample so the page is demoable. A live failure returns an empty portfolio
 * with the error — never fabricated holdings for a real wallet.
 */
export async function fetchPortfolio(owner: string) {
  if (!API_BASE) return demo(demoPortfolio(owner));
  try {
    return await live(`/portfolio/${owner}`, PortfolioSchema);
  } catch (e) {
    return {
      data: {
        owner,
        holdings: [],
        holdingCount: 0,
        totalValueUsd: 0,
        totalExitValueUsd: 0,
        asOf: "live",
      },
      isDemo: false,
      asOf: "live",
      error: e instanceof Error ? e.message : "request failed",
    };
  }
}

/**
 * Build a non-custodial buy transaction (USDC -> xStock) via Jupiter. Requires
 * a live backend — there is no sample tx to sign. Returns the quote + the
 * base64 transaction for the wallet to sign and send.
 */
export async function buildBuy(
  symbol: string,
  amountUsd: number,
  owner: string,
): Promise<DataEnvelope<SwapBuild | null>> {
  if (!API_BASE) {
    return { data: null, isDemo: true, asOf: DATA_AS_OF, error: "Buying needs the live backend" };
  }
  try {
    const res = await fetch(`${API_BASE}/swap/buy`, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ symbol, amountUsd, owner }),
    });
    if (!res.ok) {
      const body: unknown = await res.json().catch(() => null);
      const msg =
        body && typeof body === "object" && "message" in body && typeof body.message === "string"
          ? body.message
          : `${res.status} ${res.statusText}`;
      throw new Error(msg);
    }
    const json: unknown = await res.json();
    return { data: SwapBuildSchema.parse(json), isDemo: false, asOf: "live" };
  } catch (e) {
    return {
      data: null,
      isDemo: false,
      asOf: "live",
      error: e instanceof Error ? e.message : "request failed",
    };
  }
}

export async function fetchTokenIntel(mint: string, symbol?: string, name?: string) {
  if (!API_BASE) return demo(demoTokenIntel(mint, symbol, name));
  try {
    return await live(`/token/${mint}`, TokenIntelSchema);
  } catch (e) {
    return demo(
      demoTokenIntel(mint, symbol, name),
      e instanceof Error ? e.message : "request failed",
    );
  }
}

export async function fetchArbitrage(notionalUsd = 500, limit = 30, minSpread = 1) {
  if (!API_BASE) return demo(demoArbScan(notionalUsd));
  try {
    const params = new URLSearchParams({
      notional: String(notionalUsd),
      limit: String(limit),
      minSpread: String(minSpread),
    });
    return await live(`/arbitrage?${params}`, ArbScanSchema);
  } catch (e) {
    return demo(demoArbScan(notionalUsd), e instanceof Error ? e.message : "request failed");
  }
}

export async function fetchVenues(symbol: string, notionalUsd = 1000) {
  if (!API_BASE) return demo(demoVenues(getDemoAsset(symbol), notionalUsd));
  try {
    const params = new URLSearchParams({ notional: String(notionalUsd) });
    return await live(`/venues/${symbol}?${params}`, VenueComparisonSchema);
  } catch (e) {
    return demo(
      demoVenues(getDemoAsset(symbol), notionalUsd),
      e instanceof Error ? e.message : "request failed",
    );
  }
}

export async function fetchSolanaAsset(mint: string) {
  if (!API_BASE) return demo(DEMO_SOLANA_ASSET);
  try {
    return await live(`/solana/asset/${mint}`, SolanaAssetSchema);
  } catch (e) {
    return demo(DEMO_SOLANA_ASSET, e instanceof Error ? e.message : "request failed");
  }
}
