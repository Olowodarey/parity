import { z } from "zod";

/**
 * Runtime-validated shapes for every piece of market data the UI renders.
 *
 * These mirror the *proposed* backend contracts (see lib/api-client.ts). They
 * are the single seam where real API responses are validated before they reach
 * a component — if the live backend differs, change the schema here and the
 * types propagate everywhere.
 */

export const MarketStatus = z.enum(["open", "closed", "pre_market", "after_hours"]);
export type MarketStatus = z.infer<typeof MarketStatus>;

export const ReconciliationStatus = z.enum(["consistent", "attention", "unavailable"]);
export type ReconciliationStatus = z.infer<typeof ReconciliationStatus>;

/** What the token represents: a stock, ETF, commodity, index, or other RWA. */
export const AssetType = z.enum(["stock", "etf", "commodity", "index", "other"]);
export type AssetType = z.infer<typeof AssetType>;

/** A tokenized equity and its current market picture. */
export const AssetSchema = z.object({
  symbol: z.string(), // tokenized ticker, e.g. "AAPLx"
  name: z.string(),
  underlyingSymbol: z.string(), // reference equity ticker, e.g. "AAPL"
  issuer: z.string(),
  chain: z.string(),
  mint: z.string(), // Solana mint address
  assetType: AssetType,
  logoUrl: z.string().nullable().default(null), // CoinGecko-hosted asset logo
  tokenProgram: z.enum(["Token-2022", "SPL Token"]),
  tokenPrice: z.number(), // USD, on-chain market price
  // null when the underlying equity reference couldn't be fetched — the token
  // still lists with its on-chain price; the premium is simply unavailable.
  referencePrice: z.number().nullable(), // USD, normalized underlying reference
  premiumPct: z.number().nullable(), // (tokenPrice - referencePrice) / referencePrice * 100
  change24hPct: z.number(),
  liquidityUsd: z.number(),
  volume24hUsd: z.number(),
  marketStatus: MarketStatus,
  spark: z.array(z.number()).min(2), // recent price path for the sparkline
  referenceAsOf: z.string().nullable(), // ISO timestamp of the reference price
  // Cross-chain parity: signed % gap of the best credible other-chain venue vs
  // the Solana price (negative = cheaper elsewhere), and which chain. null when
  // Solana-only. Defaulted so older cached rows still parse.
  crossChainGapPct: z.number().nullable().default(null),
  crossChainVenue: z.string().nullable().default(null),
});
export type Asset = z.infer<typeof AssetSchema>;

/** Compact row for the scrolling ticker. */
export const TickerItemSchema = z.object({
  symbol: z.string(),
  tokenPrice: z.number(),
  referencePrice: z.number().nullable(),
  premiumPct: z.number().nullable(),
  change24hPct: z.number(),
});
export type TickerItem = z.infer<typeof TickerItemSchema>;

/** Result of the effective-cost simulation for a given transaction size. */
export const CostEstimateSchema = z.object({
  symbol: z.string(),
  notionalUsd: z.number(),
  referencePrice: z.number().nullable(),
  tokenPrice: z.number(),
  headlinePremiumPct: z.number().nullable(),
  priceImpactPct: z.number(),
  feesPct: z.number(),
  avgExecutionPrice: z.number(),
  effectivePremiumPct: z.number().nullable(),
  poolLiquidityUsd: z.number(),
  /** where the estimate came from: a live Jupiter route quote, or the fallback model */
  source: z.enum(["jupiter", "model"]),
});
export type CostEstimate = z.infer<typeof CostEstimateSchema>;

/** A single step in a corporate-action reconciliation. */
export const ReconEventSchema = z.object({
  label: z.string(),
  at: z.string(), // display timestamp
  state: z.enum(["done", "active", "pending"]),
});
export type ReconEvent = z.infer<typeof ReconEventSchema>;

/** A recorded multiplier observation (change-log entry). */
export const MultiplierObservationSchema = z.object({
  at: z.string(),
  onchainMultiplier: z.string(),
  issuerMultiplier: z.string().nullable(),
  status: ReconciliationStatus,
});
export type MultiplierObservation = z.infer<typeof MultiplierObservationSchema>;

/** Issuer vs on-chain multiplier reconciliation. */
export const CorporateActionSchema = z.object({
  symbol: z.string(),
  summary: z.string(),
  issuerMultiplier: z.string(),
  onchainMultiplier: z.string(),
  status: ReconciliationStatus,
  events: z.array(ReconEventSchema),
  changeLog: z.array(MultiplierObservationSchema),
});
export type CorporateAction = z.infer<typeof CorporateActionSchema>;

/** Solana token metadata as inspected over RPC. */
export const SolanaAssetSchema = z.object({
  mint: z.string(),
  program: z.enum(["Token-2022", "SPL Token"]),
  decimals: z.number(),
  scaledUiMultiplier: z.string(),
  extensions: z.array(z.string()),
  mintAuthority: z.string().nullable(),
  freezeAuthority: z.string().nullable(),
});
export type SolanaAsset = z.infer<typeof SolanaAssetSchema>;

export const PricePointSchema = z.object({ t: z.number(), close: z.number() });
export type PricePoint = z.infer<typeof PricePointSchema>;

/** Percentile band of premium vs reference over time, from stored snapshots. */
export const PremiumBandSchema = z.object({
  count: z.number(),
  p10: z.number(),
  p50: z.number(),
  p90: z.number(),
  low: z.number(),
  high: z.number(),
});
export type PremiumBand = z.infer<typeof PremiumBandSchema>;

/** Token price history + range stats + premium fair-value band. */
export const HistoricalSchema = z.object({
  symbol: z.string(),
  points: z.array(PricePointSchema),
  low: z.number(),
  high: z.number(),
  avg: z.number(),
  premiumBand: PremiumBandSchema.nullable(),
  asOf: z.string(),
});
export type Historical = z.infer<typeof HistoricalSchema>;

export const SignalSchema = z.object({
  code: z.string(),
  title: z.string(),
  detail: z.string(),
  tone: z.enum(["info", "warn"]),
});
export type Signal = z.infer<typeof SignalSchema>;

/** Plain-language explanation of an asset's current conditions, from available evidence. */
export const ExplanationSchema = z.object({
  symbol: z.string(),
  signals: z.array(SignalSchema),
  limitations: z.array(z.string()),
  asOf: z.string(),
});
export type Explanation = z.infer<typeof ExplanationSchema>;

/** Market summary across all supported assets. */
export const OverviewSchema = z.object({
  assetsCount: z.number(),
  avgPremiumPct: z.number(),
  crossChainGapCount: z.number().default(0),
  totalLiquidityUsd: z.number(),
  totalVolume24hUsd: z.number(),
  asOf: z.string(),
});
export type Overview = z.infer<typeof OverviewSchema>;

/** A live cross-chain price dislocation (buy cheap on one chain, richer on another). */
export const ArbOpportunitySchema = z.object({
  symbol: z.string(),
  name: z.string(),
  buyNetwork: z.string(),
  buyNetworkLabel: z.string(),
  buyPrice: z.number(),
  sellNetwork: z.string(),
  sellNetworkLabel: z.string(),
  sellPrice: z.number(),
  spreadPct: z.number(),
  tradableLiquidityUsd: z.number(),
  venueCount: z.number(),
});
export type ArbOpportunity = z.infer<typeof ArbOpportunitySchema>;

/** Cross-chain arbitrage scan across the most-liquid assets, all from CoinGecko. */
export const ArbScanSchema = z.object({
  notionalUsd: z.number(),
  scanned: z.number(),
  opportunities: z.array(ArbOpportunitySchema),
  asOf: z.string(),
});
export type ArbScan = z.infer<typeof ArbScanSchema>;

/** One chain's trading picture for a tokenized stock (all from CoinGecko). */
export const VenueSchema = z.object({
  network: z.string(),
  networkLabel: z.string(),
  address: z.string(),
  price: z.number(),
  liquidityUsd: z.number(),
  poolCount: z.number(),
  volume24hUsd: z.number(),
  deviationPct: z.number().nullable(), // vs the deepest venue; null for it
  sufficientLiquidity: z.boolean(), // can plausibly absorb the requested size
});
export type Venue = z.infer<typeof VenueSchema>;

/** A tokenized stock priced across every chain it trades on. */
export const VenueComparisonSchema = z.object({
  symbol: z.string(),
  name: z.string(),
  underlyingSymbol: z.string(),
  notionalUsd: z.number(),
  deepestNetwork: z.string(), // deepest-liquidity chain = reference price
  venues: z.array(VenueSchema), // deepest liquidity first
  spreadPct: z.number().nullable(),
  asOf: z.string(),
});
export type VenueComparison = z.infer<typeof VenueComparisonSchema>;

/** One tokenized-stock position held by a connected Solana wallet. */
export const PortfolioHoldingSchema = z.object({
  symbol: z.string(),
  name: z.string(),
  mint: z.string(),
  units: z.number(),
  tokenPrice: z.number(),
  valueUsd: z.number(),
  premiumPct: z.number().nullable(),
  change24hPct: z.number(),
  liquidityUsd: z.number(),
  priceImpactPct: z.number(), // to exit the whole position at once
  exitValueUsd: z.number(), // realizable after impact + fees
});
export type PortfolioHolding = z.infer<typeof PortfolioHoldingSchema>;

/** A connected wallet's tokenized-stock positions, priced from CoinGecko. */
export const PortfolioSchema = z.object({
  owner: z.string(),
  holdings: z.array(PortfolioHoldingSchema),
  holdingCount: z.number(),
  totalValueUsd: z.number(),
  totalExitValueUsd: z.number(),
  asOf: z.string(),
});
export type Portfolio = z.infer<typeof PortfolioSchema>;

/** 24h trading activity on a token's deepest pool (CoinGecko on-chain). */
export const TokenActivitySchema = z.object({
  buys: z.number(),
  sells: z.number(),
  buyers: z.number(),
  sellers: z.number(),
  uniqueTraders: z.number(),
});
export type TokenActivity = z.infer<typeof TokenActivitySchema>;

/** Token intelligence / safety signal for a tokenized stock, from CoinGecko. */
export const TokenIntelSchema = z.object({
  mint: z.string(),
  symbol: z.string(),
  name: z.string(),
  gtScore: z.number().nullable(),
  gtVerified: z.boolean(),
  holdersCount: z.number().nullable(),
  top10Pct: z.number().nullable(),
  isHoneypot: z.boolean().nullable(),
  mintAuthority: z.string().nullable(),
  freezeAuthority: z.string().nullable(),
  activity24h: TokenActivitySchema.nullable(),
  asOf: z.string(),
});
export type TokenIntel = z.infer<typeof TokenIntelSchema>;

/** A built, unsigned buy transaction + the quote behind it (Jupiter, non-custodial). */
export const SwapBuildSchema = z.object({
  symbol: z.string(),
  mint: z.string(),
  inUsd: z.number(),
  outAmount: z.string(),
  outUnits: z.number(),
  pricePerToken: z.number(),
  priceImpactPct: z.number(),
  slippageBps: z.number(),
  swapTransaction: z.string(), // base64 VersionedTransaction
});
export type SwapBuild = z.infer<typeof SwapBuildSchema>;

/** Which way the effective premium must cross the threshold to fire. */
export const AlertDirection = z.enum(["below", "above"]);
export type AlertDirection = z.infer<typeof AlertDirection>;

export const AlertStatus = z.enum(["active", "triggered", "canceled"]);
export type AlertStatus = z.infer<typeof AlertStatus>;

/** POST /alerts body — watch an asset's effective premium at a given size. */
export const CreateAlertSchema = z.object({
  email: z.email().max(254),
  symbol: z.string().min(1).max(16),
  notionalUsd: z.number().positive().max(100_000_000),
  thresholdPct: z.number().min(-100).max(1000),
  direction: AlertDirection.default("below"),
});
export type CreateAlert = z.infer<typeof CreateAlertSchema>;

/** A stored price alert as returned by the API. */
export const PriceAlertSchema = z.object({
  token: z.string(),
  email: z.string(),
  symbol: z.string(),
  notionalUsd: z.number(),
  thresholdPct: z.number(),
  direction: AlertDirection,
  status: AlertStatus,
  lastEffectivePct: z.number().nullable(),
  createdAt: z.string(),
  triggeredAt: z.string().nullable(),
});
export type PriceAlert = z.infer<typeof PriceAlertSchema>;

/** Wrapper the client returns so the UI always knows the provenance of data. */
export type DataEnvelope<T> = {
  data: T;
  /** true when the value is Parity's bundled sample data, not a live feed. */
  isDemo: boolean;
  /** display string for "as of"; never derived from Date.now() at render time. */
  asOf: string;
  /** set when a live fetch failed and the UI fell back to sample data. */
  error?: string;
};
