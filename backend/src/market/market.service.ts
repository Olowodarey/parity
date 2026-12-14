import {
  BadGatewayException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '../config/config.service';
import { CoinGeckoService } from '../providers/coingecko.service';
import { SolanaService } from '../providers/solana.service';
import {
  ReferenceService,
  usMarketStatus,
} from '../providers/reference.service';
import { AssetRegistryService } from '../assets/asset-registry.service';
import { MarketCacheService } from '../persistence/market-cache.service';
import { VenuesService } from '../venues/venues.service';
import { type SupportedAsset } from '../assets/assets.registry';
import {
  AssetSchema,
  OverviewSchema,
  TickerItemSchema,
  type Asset,
  type Overview,
  type TickerItem,
} from '../contract/schemas';

@Injectable()
export class MarketService {
  private readonly logger = new Logger(MarketService.name);

  constructor(
    private readonly config: ConfigService,
    private readonly coingecko: CoinGeckoService,
    private readonly solana: SolanaService,
    private readonly reference: ReferenceService,
    private readonly registry: AssetRegistryService,
    private readonly cache: MarketCacheService,
    private readonly venues: VenuesService,
  ) {}

  async getAsset(symbol: string): Promise<Asset> {
    const reg = await this.registry.findBySymbol(symbol);
    if (!reg) throw new NotFoundException(`Unknown symbol: ${symbol}`);
    try {
      // Single asset — affordable to include the cross-chain parity.
      return await this.buildAsset(reg, true);
    } catch (err) {
      throw new BadGatewayException(
        `Failed to build ${reg.symbol}: ${(err as Error).message}`,
      );
    }
  }

  /**
   * The market list. Served from the background-filled cache when it's warm
   * (the whole universe in one query, deepest liquidity first); otherwise a
   * bounded live build so a cold start still returns something.
   */
  async getAssets(): Promise<Asset[]> {
    if (this.cache.enabled) {
      const cached = await this.cache.listLatest();
      if (cached.length > 0) return cached;
    }
    return this.buildUniverseLive();
  }

  /**
   * A bounded page of the discovered universe, built with limited concurrency.
   *
   * The discovered catalog can be hundreds of assets, so building every one
   * serially per request is infeasible and would trip provider rate limits. We
   * build the first MARKET_ASSET_LIMIT assets, MARKET_BUILD_CONCURRENCY at a
   * time; the provider cache makes repeat calls cheap. Assets whose upstream
   * lookups fail are skipped, so a bad mint drops that row rather than the list.
   */
  async buildUniverseLive(): Promise<Asset[]> {
    const universe = await this.registry.list();
    const page = universe.slice(0, this.config.env.MARKET_ASSET_LIMIT);
    const built = await mapWithConcurrency(
      page,
      this.config.env.MARKET_BUILD_CONCURRENCY,
      async (reg) => {
        try {
          return await this.buildAsset(reg);
        } catch (err) {
          this.logger.warn(
            `Skipped ${reg.symbol}: ${err instanceof Error ? err.message : 'unknown error'}`,
          );
          return null;
        }
      },
    );
    // Preserve the registry's order (seed first, then alphabetical).
    return built.filter((a): a is Asset => a !== null);
  }

  /** Build one asset by registry entry (used by the background snapshot job). */
  async buildOne(reg: SupportedAsset): Promise<Asset> {
    // The background job can afford the extra cross-chain calls; it warms the
    // cache so the market list serves the parity column from one query.
    return this.buildAsset(reg, true);
  }

  async getTicker(): Promise<TickerItem[]> {
    const assets = await this.getAssets();
    return assets.map((a) =>
      TickerItemSchema.parse({
        symbol: a.symbol,
        tokenPrice: a.tokenPrice,
        referencePrice: a.referencePrice,
        premiumPct: a.premiumPct,
        change24hPct: a.change24hPct,
      }),
    );
  }

  async getOverview(): Promise<Overview> {
    const assets = await this.getAssets();
    const count = assets.length;
    // Average only over assets with a known premium (reference available).
    const priced = assets
      .map((a) => a.premiumPct)
      .filter((p): p is number => p != null);
    const avgPremium = priced.length
      ? priced.reduce((s, p) => s + p, 0) / priced.length
      : 0;
    const crossChainGapCount = assets.filter(
      (a) => a.crossChainGapPct != null,
    ).length;
    return OverviewSchema.parse({
      assetsCount: count,
      avgPremiumPct: round2(avgPremium),
      crossChainGapCount,
      totalLiquidityUsd: Math.round(
        assets.reduce((s, a) => s + a.liquidityUsd, 0),
      ),
      totalVolume24hUsd: Math.round(
        assets.reduce((s, a) => s + a.volume24hUsd, 0),
      ),
      asOf: new Date().toISOString(),
    });
  }

  private async buildAsset(
    reg: SupportedAsset,
    withCrossChain = false,
  ): Promise<Asset> {
    // Price is required; a token with no market isn't worth listing.
    const market = await this.coingecko.getTokenMarket(
      reg.mint,
      reg.coingeckoId,
    );
    if (!(market.tokenPriceUsd > 0)) {
      throw new Error('no market price');
    }
    // Solana metadata and the equity reference are both best-effort: the public
    // RPC rate-limits heavy discovery and the reference provider may be down, so
    // a failure defaults the metadata (xStocks are Token-2022, multiplier 1) and
    // marks the premium unavailable rather than dropping the whole row.
    const sol = await this.solana.getTokenInfo(reg.mint).catch(() => null);
    const ref = await this.reference
      .getReference(reg.underlyingSymbol)
      .catch(() => null);
    const crossChain = withCrossChain
      ? await this.crossChainParity(reg.symbol)
      : { gapPct: null, venue: null };

    // The token may track `multiplier` underlying shares; normalize the
    // reference to the same basis before comparing.
    const multiplier = parseFloat(sol?.scaledUiMultiplier ?? '1') || 1;
    const normalizedReference = ref ? ref.price * multiplier : null;
    const premiumPct =
      normalizedReference != null && normalizedReference !== 0
        ? ((market.tokenPriceUsd - normalizedReference) / normalizedReference) *
          100
        : null;

    return AssetSchema.parse({
      symbol: reg.symbol,
      name: reg.name,
      underlyingSymbol: reg.underlyingSymbol,
      issuer: reg.issuer,
      chain: reg.chain,
      mint: reg.mint,
      assetType: reg.assetType ?? 'stock',
      logoUrl: market.imageUrl,
      tokenProgram: sol?.program ?? 'Token-2022',
      tokenPrice: market.tokenPriceUsd,
      referencePrice:
        normalizedReference != null ? round2(normalizedReference) : null,
      premiumPct: premiumPct != null ? round2(premiumPct) : null,
      change24hPct: round2(market.change24hPct),
      liquidityUsd: Math.round(market.liquidityUsd),
      volume24hUsd: Math.round(market.volume24hUsd),
      marketStatus: ref ? ref.marketStatus : usMarketStatus(),
      spark: market.spark,
      referenceAsOf: ref ? ref.asOf : null,
      crossChainGapPct: crossChain.gapPct,
      crossChainVenue: crossChain.venue,
    });
  }

  /**
   * Cross-chain parity (all CoinGecko): compares the Solana price against the
   * same token's price on other chains and reports the gap to the **deepest**
   * credible alternative — not the widest, which would surface the broken thin
   * pools. A credible alt must have enough liquidity to trade and a plausible
   * price (within 0.7x–1.4x of Solana); gaps beyond MAX_PARITY_GAP_PCT are
   * treated as bad pool data and dropped. null = Solana-only or no credible
   * alternative. Best-effort: never fails the asset build.
   */
  private async crossChainParity(
    symbol: string,
  ): Promise<{ gapPct: number | null; venue: string | null }> {
    const none = { gapPct: null, venue: null };
    try {
      const cmp = await this.venues.compare(symbol, 500);
      const solana = cmp.venues.find((v) => v.network === 'solana');
      if (!solana || solana.price <= 0) return none;
      const alts = cmp.venues.filter(
        (v) =>
          v.network !== 'solana' &&
          v.sufficientLiquidity &&
          v.price >= solana.price * 0.7 &&
          v.price <= solana.price * 1.4,
      );
      if (alts.length === 0) return none;
      // The deepest-liquidity alternative is the most trustworthy comparison.
      const best = alts.reduce((a, b) =>
        b.liquidityUsd > a.liquidityUsd ? b : a,
      );
      const gapPct = round2(((best.price - solana.price) / solana.price) * 100);
      if (Math.abs(gapPct) > MAX_PARITY_GAP_PCT) return none;
      return { gapPct, venue: best.networkLabel };
    } catch {
      return none;
    }
  }
}

// A credible cross-chain parity gap; beyond this is thin-pool noise, not a signal.
const MAX_PARITY_GAP_PCT = 30;

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Map over items with at most `limit` promises in flight, preserving input
 * order in the result. A small worker pool: each worker pulls the next index
 * until the queue is drained.
 */
async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  fn: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  const workers = Array.from(
    { length: Math.min(limit, items.length) },
    async () => {
      while (next < items.length) {
        const i = next++;
        results[i] = await fn(items[i], i);
      }
    },
  );
  await Promise.all(workers);
  return results;
}
