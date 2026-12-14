import { z } from 'zod';

/**
 * Response/request contract — the single source of truth, mirroring
 * frontend/lib/types.ts. Keep these in sync so the client's Zod parse of a
 * live response always succeeds.
 */

export const MarketStatus = z.enum([
  'open',
  'closed',
  'pre_market',
  'after_hours',
]);
export type MarketStatus = z.infer<typeof MarketStatus>;

export const ReconciliationStatus = z.enum([
  'consistent',
  'attention',
  'unavailable',
]);
export type ReconciliationStatus = z.infer<typeof ReconciliationStatus>;

export const TokenProgram = z.enum(['Token-2022', 'SPL Token']);
export type TokenProgram = z.infer<typeof TokenProgram>;

export const AssetType = z.enum([
  'stock',
  'etf',
  'commodity',
  'index',
  'other',
]);
export type AssetType = z.infer<typeof AssetType>;

export const AssetSchema = z.object({
  symbol: z.string(),
  name: z.string(),
  underlyingSymbol: z.string(),
  issuer: z.string(),
  chain: z.string(),
  mint: z.string(),
  assetType: AssetType,
  // CoinGecko-hosted logo for the asset; null when none. Default so older
  // cached rows (without the key) still parse.
  logoUrl: z.string().nullable().default(null),
  tokenProgram: TokenProgram,
  tokenPrice: z.number(),
  // null when the underlying equity reference couldn't be fetched (the token
  // still lists with its on-chain price; the premium is simply unavailable).
  referencePrice: z.number().nullable(),
  premiumPct: z.number().nullable(),
  change24hPct: z.number(),
  liquidityUsd: z.number(),
  volume24hUsd: z.number(),
  marketStatus: MarketStatus,
  spark: z.array(z.number()).min(2),
  referenceAsOf: z.string().nullable(),
  // Cross-chain parity: how far the best credible other-chain venue sits from
  // the Solana price (signed %, negative = cheaper elsewhere), and which chain.
  // null when the token is Solana-only or no credible alt venue — all CoinGecko.
  // Default null so pre-existing cached rows (without these keys) still parse.
  crossChainGapPct: z.number().nullable().default(null),
  crossChainVenue: z.string().nullable().default(null),
});
export type Asset = z.infer<typeof AssetSchema>;

export const TickerItemSchema = z.object({
  symbol: z.string(),
  tokenPrice: z.number(),
  referencePrice: z.number().nullable(),
  premiumPct: z.number().nullable(),
  change24hPct: z.number(),
});
export type TickerItem = z.infer<typeof TickerItemSchema>;

export const CostEstimateSchema = z.object({
  symbol: z.string(),
  notionalUsd: z.number(),
  // null when the equity reference is unavailable — execution cost is still
  // computed (impact + fees), only the premium-vs-reference figures are absent.
  referencePrice: z.number().nullable(),
  tokenPrice: z.number(),
  headlinePremiumPct: z.number().nullable(),
  priceImpactPct: z.number(),
  feesPct: z.number(),
  avgExecutionPrice: z.number(),
  effectivePremiumPct: z.number().nullable(),
  poolLiquidityUsd: z.number(),
  /** where the estimate came from: a live Jupiter route quote, or the fallback model */
  source: z.enum(['jupiter', 'model']),
});
export type CostEstimate = z.infer<typeof CostEstimateSchema>;

export const ReconEventSchema = z.object({
  label: z.string(),
  at: z.string(),
  state: z.enum(['done', 'active', 'pending']),
});
export type ReconEvent = z.infer<typeof ReconEventSchema>;

/** A recorded multiplier observation (for the change-log). */
export const MultiplierObservationSchema = z.object({
  at: z.string(),
  onchainMultiplier: z.string(),
  issuerMultiplier: z.string().nullable(),
  status: ReconciliationStatus,
});
export type MultiplierObservation = z.infer<typeof MultiplierObservationSchema>;

export const CorporateActionSchema = z.object({
  symbol: z.string(),
  summary: z.string(),
  issuerMultiplier: z.string(),
  onchainMultiplier: z.string(),
  status: ReconciliationStatus,
  events: z.array(ReconEventSchema),
  /** recorded multiplier changes over time (empty until snapshots accrue) */
  changeLog: z.array(MultiplierObservationSchema),
});
export type CorporateAction = z.infer<typeof CorporateActionSchema>;

export const SolanaAssetSchema = z.object({
  mint: z.string(),
  program: TokenProgram,
  decimals: z.number(),
  scaledUiMultiplier: z.string(),
  extensions: z.array(z.string()),
  /** mint authority (can mint new supply) — null if revoked */
  mintAuthority: z.string().nullable(),
  /** freeze authority (can freeze token accounts) — null if none */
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

/** Token price history (from on-chain OHLCV) + simple range stats + premium band. */
export const HistoricalSchema = z.object({
  symbol: z.string(),
  points: z.array(PricePointSchema),
  low: z.number(),
  high: z.number(),
  avg: z.number(),
  /** premium fair-value band from accumulated snapshots; null until enough history */
  premiumBand: PremiumBandSchema.nullable(),
  asOf: z.string(),
});
export type Historical = z.infer<typeof HistoricalSchema>;

export const SignalSchema = z.object({
  code: z.string(),
  title: z.string(),
  detail: z.string(),
  tone: z.enum(['info', 'warn']),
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

export const OverviewSchema = z.object({
  assetsCount: z.number(),
  avgPremiumPct: z.number(),
  // How many assets currently show a credible cross-chain price gap.
  crossChainGapCount: z.number().default(0),
  totalLiquidityUsd: z.number(),
  totalVolume24hUsd: z.number(),
  asOf: z.string(),
});
export type Overview = z.infer<typeof OverviewSchema>;

/** GET /effective-cost/estimate query. */
export const CostQuerySchema = z.object({
  symbol: z.string().min(1),
  notional: z.coerce.number().positive().max(100_000_000),
});
export type CostQuery = z.infer<typeof CostQuerySchema>;

/** One chain's trading picture for a tokenized stock (all from CoinGecko). */
export const VenueSchema = z.object({
  network: z.string(), // GeckoTerminal network slug, e.g. "solana"
  networkLabel: z.string(), // display name, e.g. "Solana"
  address: z.string(), // token address on this chain
  price: z.number(), // deepest-pool price, USD
  liquidityUsd: z.number(), // total reserve across this chain's pools
  poolCount: z.number(),
  volume24hUsd: z.number(),
  /** price gap vs the deepest (reference) venue; null for the deepest itself */
  deviationPct: z.number().nullable(),
  /** whether this chain's liquidity can plausibly absorb the requested size */
  sufficientLiquidity: z.boolean(),
});
export type Venue = z.infer<typeof VenueSchema>;

/** A tokenized stock priced across every chain it trades on. */
export const VenueComparisonSchema = z.object({
  symbol: z.string(),
  name: z.string(),
  underlyingSymbol: z.string(),
  notionalUsd: z.number(),
  /** the deepest-liquidity chain, taken as the reference price */
  deepestNetwork: z.string(),
  /** venues, deepest liquidity first */
  venues: z.array(VenueSchema),
  /** max price spread across venues with real liquidity; null if only one */
  spreadPct: z.number().nullable(),
  asOf: z.string(),
});
export type VenueComparison = z.infer<typeof VenueComparisonSchema>;

/** GET /venues/:symbol query. */
export const VenueQuerySchema = z.object({
  notional: z.coerce.number().positive().max(100_000_000).default(1000),
});
export type VenueQuery = z.infer<typeof VenueQuerySchema>;

/** One tokenized-stock position held by a connected Solana wallet. */
export const PortfolioHoldingSchema = z.object({
  symbol: z.string(),
  name: z.string(),
  mint: z.string(),
  units: z.number(), // tokens held
  tokenPrice: z.number(), // USD, on-chain price (CoinGecko)
  valueUsd: z.number(), // units * tokenPrice (mark-to-market)
  premiumPct: z.number().nullable(),
  change24hPct: z.number(),
  liquidityUsd: z.number(),
  /** price impact to exit the whole position at once (pool-depth model) */
  priceImpactPct: z.number(),
  /** realizable value after impact + fees — the honest "what you'd actually get" */
  exitValueUsd: z.number(),
});
export type PortfolioHolding = z.infer<typeof PortfolioHoldingSchema>;

/** A connected wallet's tokenized-stock positions, priced from CoinGecko. */
export const PortfolioSchema = z.object({
  owner: z.string(),
  holdings: z.array(PortfolioHoldingSchema), // by value, largest first
  holdingCount: z.number(),
  totalValueUsd: z.number(),
  /** total realizable value if everything were sold now (impact + fees applied) */
  totalExitValueUsd: z.number(),
  asOf: z.string(),
});
export type Portfolio = z.infer<typeof PortfolioSchema>;

/** 24h trading activity on a token's deepest pool (from CoinGecko on-chain). */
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
  /** GeckoTerminal trust score (0-100) and verified flag */
  gtScore: z.number().nullable(),
  gtVerified: z.boolean(),
  holdersCount: z.number().nullable(),
  /** share of supply held by the top 10 holders — concentration risk */
  top10Pct: z.number().nullable(),
  isHoneypot: z.boolean().nullable(),
  /** on-chain authorities — null means renounced (safer) */
  mintAuthority: z.string().nullable(),
  freezeAuthority: z.string().nullable(),
  activity24h: TokenActivitySchema.nullable(),
  asOf: z.string(),
});
export type TokenIntel = z.infer<typeof TokenIntelSchema>;

/** POST /swap/buy body — build a non-custodial USDC->xStock buy via Jupiter. */
export const CreateSwapSchema = z.object({
  symbol: z.string().min(1).max(16),
  amountUsd: z.coerce.number().positive().max(1_000_000),
  owner: z.string().min(32).max(44), // the connecting wallet's public key
});
export type CreateSwap = z.infer<typeof CreateSwapSchema>;

/** A built, unsigned buy transaction plus the quote behind it. The wallet signs
 * and sends `swapTransaction`; Parity never holds funds or signs. */
export const SwapBuildSchema = z.object({
  symbol: z.string(),
  mint: z.string(),
  inUsd: z.number(), // USDC spent
  outAmount: z.string(), // output in token base units (integer string)
  outUnits: z.number(), // output in whole tokens
  pricePerToken: z.number(), // effective USD price per token for this route
  priceImpactPct: z.number(),
  slippageBps: z.number(),
  /** base64 serialized VersionedTransaction for the wallet to sign + send */
  swapTransaction: z.string(),
});
export type SwapBuild = z.infer<typeof SwapBuildSchema>;

/** A live cross-chain price dislocation: buy cheap on one chain, richer on another. */
export const ArbOpportunitySchema = z.object({
  symbol: z.string(),
  name: z.string(),
  buyNetwork: z.string(),
  buyNetworkLabel: z.string(),
  buyPrice: z.number(),
  sellNetwork: z.string(),
  sellNetworkLabel: z.string(),
  sellPrice: z.number(),
  /** (sell - buy) / buy * 100 */
  spreadPct: z.number(),
  /** min liquidity of the two legs — how much the gap could realistically absorb */
  tradableLiquidityUsd: z.number(),
  /** how many chains had enough liquidity to be a leg */
  venueCount: z.number(),
});
export type ArbOpportunity = z.infer<typeof ArbOpportunitySchema>;

/** Cross-chain arbitrage scan across the most-liquid assets, all from CoinGecko. */
export const ArbScanSchema = z.object({
  notionalUsd: z.number(),
  scanned: z.number(),
  opportunities: z.array(ArbOpportunitySchema), // biggest spread first
  asOf: z.string(),
});
export type ArbScan = z.infer<typeof ArbScanSchema>;

/** GET /arbitrage query. */
export const ArbQuerySchema = z.object({
  limit: z.coerce.number().positive().max(100).default(30),
  notional: z.coerce.number().positive().max(100_000_000).default(500),
  minSpread: z.coerce.number().min(0).max(1000).default(1),
});
export type ArbQuery = z.infer<typeof ArbQuerySchema>;

/** Which way the effective premium must cross the threshold to fire. */
export const AlertDirection = z.enum(['below', 'above']);
export type AlertDirection = z.infer<typeof AlertDirection>;

export const AlertStatus = z.enum(['active', 'triggered', 'canceled']);
export type AlertStatus = z.infer<typeof AlertStatus>;

/**
 * POST /alerts body — watch an asset's *effective* premium (true cost at a given
 * size) and fire when it crosses a threshold. Size matters: effective premium
 * depends on trade size, so the notional is part of the alert.
 */
export const CreateAlertSchema = z.object({
  email: z.email().max(254),
  symbol: z.string().min(1).max(16),
  notionalUsd: z.coerce.number().positive().max(100_000_000),
  thresholdPct: z.coerce.number().min(-100).max(1000),
  direction: AlertDirection.default('below'),
});
export type CreateAlert = z.infer<typeof CreateAlertSchema>;

/** GET /alerts?email= query. */
export const AlertListQuerySchema = z.object({
  email: z.email().max(254),
});
export type AlertListQuery = z.infer<typeof AlertListQuerySchema>;

/** A stored price alert as returned by the API. The opaque `token` is the public
 * handle used to view or cancel it — the sequential row id is never exposed. */
export const PriceAlertSchema = z.object({
  token: z.string(),
  email: z.string(),
  symbol: z.string(),
  notionalUsd: z.number(),
  thresholdPct: z.number(),
  direction: AlertDirection,
  status: AlertStatus,
  /** most recent effective premium observed for this alert; null until evaluated */
  lastEffectivePct: z.number().nullable(),
  createdAt: z.string(),
  triggeredAt: z.string().nullable(),
});
export type PriceAlert = z.infer<typeof PriceAlertSchema>;
