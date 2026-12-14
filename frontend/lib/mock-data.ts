import type {
  Asset,
  CorporateAction,
  CostEstimate,
  Historical,
  SolanaAsset,
  ArbScan,
  Portfolio,
  TickerItem,
  TokenIntel,
  VenueComparison,
} from "./types";

/**
 * Bundled SAMPLE data — not a live feed.
 *
 * Every value here is illustrative and clearly surfaced as "demo" in the UI.
 * Timestamps are fixed strings on purpose: with Next.js Cache Components,
 * reading Date.now()/new Date() during render breaks the static prerender, and
 * — more importantly — presenting a computed "now" would imply live data we do
 * not have. When the real backend is connected, lib/api-client.ts replaces
 * these with validated responses and flips `isDemo` to false.
 */

export const IS_DEMO = true;

/** Fixed, human-readable "as of" shown wherever sample data appears. */
export const DATA_AS_OF = "5 Dec 2026, 20:00 UTC";
export const REFERENCE_AS_OF = "2026-12-05T20:00:00Z";

// Small helper to keep sample sparklines deterministic (no Math.random at render).
function path(base: number, pattern: number[]): number[] {
  return pattern.map((d) => Number((base * (1 + d / 100)).toFixed(2)));
}

export const DEMO_ASSETS: Asset[] = [
  {
    symbol: "AAPLx",
    name: "Apple",
    underlyingSymbol: "AAPL",
    issuer: "xStocks",
    chain: "Solana",
    mint: "XsbEhLAtcf6HdfpFZ5xEMdqW8nfAvcsP5bdudRLJzJp",
    assetType: "stock",
    logoUrl: null,
    tokenProgram: "Token-2022",
    tokenPrice: 242.18,
    referencePrice: 243.9,
    premiumPct: -0.71,
    change24hPct: 0.42,
    liquidityUsd: 1_840_000,
    volume24hUsd: 612_000,
    marketStatus: "closed",
    spark: path(243, [-0.4, -0.2, -0.6, -0.3, 0.1, -0.2, -0.5, -0.7, -0.6, -0.71]),
    referenceAsOf: REFERENCE_AS_OF,
    crossChainGapPct: -2.1,
    crossChainVenue: "BNB Chain",
  },
  {
    symbol: "TSLAx",
    name: "Tesla",
    underlyingSymbol: "TSLA",
    issuer: "xStocks",
    chain: "Solana",
    mint: "XsDoVfqeBukxuZHWhdvWHBhgEHjGNst4MLodqsJHzoB",
    assetType: "stock",
    logoUrl: null,
    tokenProgram: "Token-2022",
    tokenPrice: 419.64,
    referencePrice: 426.1,
    premiumPct: -1.52,
    change24hPct: -0.88,
    liquidityUsd: 2_310_000,
    volume24hUsd: 1_204_000,
    marketStatus: "closed",
    spark: path(426, [0.2, -0.1, -0.4, -0.7, -0.9, -1.1, -1.3, -1.2, -1.4, -1.52]),
    referenceAsOf: REFERENCE_AS_OF,
    crossChainGapPct: 1.4,
    crossChainVenue: "Ethereum",
  },
  {
    symbol: "SPYx",
    name: "S&P 500 ETF",
    underlyingSymbol: "SPY",
    issuer: "xStocks",
    chain: "Solana",
    mint: "XsoCS1TfEyfFhfvj8EtZ528L3CaKBDBRqRapnBbDF2W",
    assetType: "etf",
    logoUrl: null,
    tokenProgram: "Token-2022",
    tokenPrice: 681.4,
    referencePrice: 679.2,
    premiumPct: 0.32,
    change24hPct: 0.19,
    liquidityUsd: 3_120_000,
    volume24hUsd: 988_000,
    marketStatus: "closed",
    spark: path(679, [0.0, 0.1, 0.05, 0.12, 0.2, 0.18, 0.25, 0.22, 0.3, 0.32]),
    referenceAsOf: REFERENCE_AS_OF,
    crossChainGapPct: -3.2,
    crossChainVenue: "BNB Chain",
  },
  {
    symbol: "NVDAx",
    name: "NVIDIA",
    underlyingSymbol: "NVDA",
    issuer: "xStocks",
    chain: "Solana",
    mint: "Xs3eBt7uRfJX8QUs4suhyU8p2M6DoUDrJyWBa8LLZsg",
    assetType: "stock",
    logoUrl: null,
    tokenProgram: "Token-2022",
    tokenPrice: 184.07,
    referencePrice: 182.4,
    premiumPct: 0.92,
    change24hPct: 1.34,
    liquidityUsd: 1_460_000,
    volume24hUsd: 742_000,
    marketStatus: "closed",
    spark: path(182, [-0.1, 0.1, 0.3, 0.2, 0.5, 0.6, 0.7, 0.8, 0.9, 0.92]),
    referenceAsOf: REFERENCE_AS_OF,
    crossChainGapPct: null,
    crossChainVenue: null,
  },
  {
    symbol: "MSFTx",
    name: "Microsoft",
    underlyingSymbol: "MSFT",
    issuer: "xStocks",
    chain: "Solana",
    mint: "XszvaiXGPwvk5itVsWN6xDbrn8cnQGHdn3qTZTbdNhR",
    assetType: "stock",
    logoUrl: null,
    tokenProgram: "Token-2022",
    tokenPrice: 472.6,
    referencePrice: 474.3,
    premiumPct: -0.36,
    change24hPct: 0.11,
    liquidityUsd: 1_010_000,
    volume24hUsd: 401_000,
    marketStatus: "closed",
    spark: path(474, [0.1, 0.0, -0.1, -0.2, -0.15, -0.25, -0.3, -0.28, -0.34, -0.36]),
    referenceAsOf: REFERENCE_AS_OF,
    crossChainGapPct: 0.8,
    crossChainVenue: "Ethereum",
  },
  {
    symbol: "GOOGLx",
    name: "Alphabet",
    underlyingSymbol: "GOOGL",
    issuer: "xStocks",
    chain: "Solana",
    mint: "XsCPL9dNWBMvFtTmwcCA5v3xWPSMEBCszbQdiLLq6aN",
    assetType: "stock",
    logoUrl: null,
    tokenProgram: "Token-2022",
    tokenPrice: 198.44,
    referencePrice: 197.1,
    premiumPct: 0.68,
    change24hPct: 0.54,
    liquidityUsd: 870_000,
    volume24hUsd: 318_000,
    marketStatus: "closed",
    spark: path(197, [-0.2, 0.0, 0.1, 0.25, 0.3, 0.45, 0.5, 0.6, 0.65, 0.68]),
    referenceAsOf: REFERENCE_AS_OF,
    crossChainGapPct: 2.3,
    crossChainVenue: "BNB Chain",
  },
];

export const DEMO_TICKER: TickerItem[] = DEMO_ASSETS.map((a) => ({
  symbol: a.symbol,
  tokenPrice: a.tokenPrice,
  referencePrice: a.referencePrice,
  premiumPct: a.premiumPct,
  change24hPct: a.change24hPct,
}));

export const DEMO_OVERVIEW = {
  assetsCount: DEMO_ASSETS.length,
  avgPremiumPct:
    Math.round((DEMO_ASSETS.reduce((s, a) => s + (a.premiumPct ?? 0), 0) / DEMO_ASSETS.length) * 100) / 100,
  crossChainGapCount: DEMO_ASSETS.filter((a) => a.crossChainGapPct != null).length,
  totalLiquidityUsd: DEMO_ASSETS.reduce((s, a) => s + a.liquidityUsd, 0),
  totalVolume24hUsd: DEMO_ASSETS.reduce((s, a) => s + a.volume24hUsd, 0),
  asOf: REFERENCE_AS_OF,
};

/** Sample price history built from an asset's sparkline, with daily timestamps. */
export function demoHistory(asset: Asset): Historical {
  const nowSec = Math.floor(Date.now() / 1000);
  const n = asset.spark.length;
  const points = asset.spark.map((close, i) => ({
    t: nowSec - (n - 1 - i) * 86_400,
    close,
  }));
  const closes = asset.spark;
  return {
    symbol: asset.symbol,
    points,
    low: Math.min(...closes),
    high: Math.max(...closes),
    avg: Number((closes.reduce((s, c) => s + c, 0) / closes.length).toFixed(2)),
    premiumBand: null,
    asOf: new Date().toISOString(),
  };
}

export function getDemoAsset(symbol: string): Asset {
  return DEMO_ASSETS.find((a) => a.symbol === symbol) ?? DEMO_ASSETS[0];
}

/**
 * The effective-cost model used by the simulator.
 *
 * A deliberately transparent approximation: price impact scales with the trade
 * size relative to pool liquidity. This is an ESTIMATE for illustration, not a
 * guaranteed execution quote, and the UI says so.
 */
export function computeEffectiveCost(asset: Asset, notionalUsd: number): CostEstimate {
  const poolLiquidityUsd = asset.liquidityUsd;
  const headlinePremiumPct = asset.premiumPct;

  // Square-root market-impact style curve, clamped for sanity.
  const depthRatio = Math.min(notionalUsd / poolLiquidityUsd, 1);
  const priceImpactPct = Math.min(Math.sqrt(depthRatio) * 6.5, 12);

  // Representative pool + routing fee.
  const feesPct = 0.3;

  const avgExecutionPrice = asset.tokenPrice * (1 + (priceImpactPct + feesPct) / 100);
  const effectivePremiumPct =
    asset.referencePrice != null && asset.referencePrice !== 0
      ? Number(
          (((avgExecutionPrice - asset.referencePrice) / asset.referencePrice) * 100).toFixed(2),
        )
      : null;

  return {
    symbol: asset.symbol,
    notionalUsd,
    referencePrice: asset.referencePrice,
    tokenPrice: asset.tokenPrice,
    headlinePremiumPct,
    priceImpactPct: Number(priceImpactPct.toFixed(2)),
    feesPct,
    avgExecutionPrice: Number(avgExecutionPrice.toFixed(2)),
    effectivePremiumPct,
    poolLiquidityUsd,
    source: "model",
  };
}

/**
 * Sample cross-chain venue comparison. Illustrative shape only — the live
 * endpoint builds this from CoinGecko (per-chain pools). Models the real
 * pattern: Solana is the deep market; other chains are thin and mispriced.
 */
export function demoVenues(asset: Asset, notionalUsd: number): VenueComparison {
  const base = asset.tokenPrice;
  const rows = [
    { network: "solana", networkLabel: "Solana", liq: asset.liquidityUsd, dev: 0 },
    { network: "eth", networkLabel: "Ethereum", liq: 5_800, dev: 1.3 },
    { network: "bsc", networkLabel: "BNB Chain", liq: 2_200, dev: -2.0 },
    { network: "arbitrum", networkLabel: "Arbitrum", liq: 110, dev: -18.4 },
    { network: "ton", networkLabel: "TON", liq: 18, dev: -31.0 },
  ];
  const venues = rows.map((r) => ({
    network: r.network,
    networkLabel: r.networkLabel,
    address: "demo",
    price: Number((base * (1 + r.dev / 100)).toFixed(2)),
    liquidityUsd: r.liq,
    poolCount: r.liq > 1_000 ? 4 : 1,
    volume24hUsd: Math.round(r.liq * 0.3),
    deviationPct: r.network === "solana" ? null : r.dev,
    sufficientLiquidity: r.liq >= notionalUsd,
  }));
  return {
    symbol: asset.symbol,
    name: asset.name,
    underlyingSymbol: asset.underlyingSymbol,
    notionalUsd,
    deepestNetwork: "solana",
    venues,
    spreadPct: null,
    asOf: DATA_AS_OF,
  };
}

/** Sample wallet portfolio for offline/dev — clearly flagged as demo in the UI. */
export function demoPortfolio(owner: string): Portfolio {
  const picks = [
    { sym: "AAPLx", units: 12.5 },
    { sym: "NVDAx", units: 40 },
    { sym: "TSLAx", units: 6 },
  ];
  const holdings = picks.map(({ sym, units }) => {
    const a = getDemoAsset(sym);
    const valueUsd = units * a.tokenPrice;
    const depth = Math.min(valueUsd / a.liquidityUsd, 1);
    const priceImpactPct = Math.min(Math.sqrt(depth) * 6.5, 12);
    const exitValueUsd = valueUsd * (1 - (priceImpactPct + 0.3) / 100);
    return {
      symbol: a.symbol,
      name: a.name,
      mint: a.mint,
      units,
      tokenPrice: a.tokenPrice,
      valueUsd: Number(valueUsd.toFixed(2)),
      premiumPct: a.premiumPct,
      change24hPct: a.change24hPct,
      liquidityUsd: a.liquidityUsd,
      priceImpactPct: Number(priceImpactPct.toFixed(2)),
      exitValueUsd: Number(exitValueUsd.toFixed(2)),
    };
  });
  holdings.sort((x, y) => y.valueUsd - x.valueUsd);
  return {
    owner,
    holdings,
    holdingCount: holdings.length,
    totalValueUsd: Number(holdings.reduce((s, h) => s + h.valueUsd, 0).toFixed(2)),
    totalExitValueUsd: Number(
      holdings.reduce((s, h) => s + h.exitValueUsd, 0).toFixed(2),
    ),
    asOf: DATA_AS_OF,
  };
}

/** Sample token-safety intel for offline/dev — flagged as sample in the UI. */
export function demoTokenIntel(mint: string, symbol = "AAPLx", name = "Apple"): TokenIntel {
  return {
    mint,
    symbol,
    name,
    gtScore: 65.3,
    gtVerified: true,
    holdersCount: 55_218,
    top10Pct: 94.31,
    isHoneypot: false,
    mintAuthority: null,
    freezeAuthority: "A4Md9yKpVQ3RxStocksFreezeAuth11111111111111",
    activity24h: { buys: 371, sells: 508, buyers: 103, sellers: 182, uniqueTraders: 199 },
    asOf: DATA_AS_OF,
  };
}

/** Sample cross-chain arbitrage scan — modeled on the real live shape. */
export function demoArbScan(notionalUsd: number): ArbScan {
  const rows = [
    { symbol: "AAPLx", name: "Apple", buy: ["eth", "Ethereum", 297.61], sell: ["bsc", "BNB Chain", 343.94], liq: 1427 },
    { symbol: "SPYx", name: "S&P 500 ETF", buy: ["bsc", "BNB Chain", 569.6], sell: ["eth", "Ethereum", 678.9], liq: 1336 },
    { symbol: "TSLAx", name: "Tesla", buy: ["solana", "Solana", 352.7], sell: ["bsc", "BNB Chain", 384.29], liq: 347 },
    { symbol: "AMZNx", name: "Amazon", buy: ["eth", "Ethereum", 240.69], sell: ["solana", "Solana", 253.32], liq: 2587 },
    { symbol: "GOOGLx", name: "Alphabet", buy: ["eth", "Ethereum", 266.56], sell: ["bsc", "BNB Chain", 280.06], liq: 3255 },
  ] as const;
  const opportunities = rows.map((r) => {
    const spreadPct = Number((((r.sell[2] as number) - (r.buy[2] as number)) / (r.buy[2] as number) * 100).toFixed(2));
    return {
      symbol: r.symbol,
      name: r.name,
      buyNetwork: r.buy[0] as string,
      buyNetworkLabel: r.buy[1] as string,
      buyPrice: r.buy[2] as number,
      sellNetwork: r.sell[0] as string,
      sellNetworkLabel: r.sell[1] as string,
      sellPrice: r.sell[2] as number,
      spreadPct,
      tradableLiquidityUsd: r.liq,
      venueCount: 3,
    };
  });
  return {
    notionalUsd,
    scanned: 25,
    opportunities,
    asOf: DATA_AS_OF,
  };
}

export const DEMO_CORPORATE_ACTION: CorporateAction = {
  symbol: "AAPLx",
  summary:
    "A token multiplier can change how balances are displayed after issuer corporate actions such as splits or distributions. Parity compares the issuer-published value with the on-chain Token-2022 value.",
  issuerMultiplier: "1.000000",
  onchainMultiplier: "1.000000",
  status: "consistent",
  events: [
    { label: "Issuer update detected", at: "5 Dec 2026, 14:02 UTC", state: "done" },
    { label: "On-chain metadata retrieved", at: "5 Dec 2026, 14:03 UTC", state: "done" },
    { label: "Values compared", at: "5 Dec 2026, 14:03 UTC", state: "done" },
    { label: "Result recorded", at: "5 Dec 2026, 14:03 UTC", state: "active" },
  ],
  changeLog: [],
};

export const DEMO_SOLANA_ASSET: SolanaAsset = {
  mint: "XsbEhLAtcf6HdfpFZ5xEMdqW8nfAvcsP5bdudRLJzJp",
  program: "Token-2022",
  decimals: 9,
  scaledUiMultiplier: "1.000000",
  extensions: ["Scaled UI Amount", "Metadata Pointer", "Permanent Delegate", "Transfer Hook"],
  mintAuthority: null,
  freezeAuthority: "A4Md9yKpVQ3RxStocksFreezeAuth11111111111111",
};
