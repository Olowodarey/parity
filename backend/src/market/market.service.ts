import {
  BadGatewayException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '../config/config.service';
import { CoinGeckoService } from '../providers/coingecko.service';
import { SolanaService } from '../providers/solana.service';
import { ReferenceService } from '../providers/reference.service';
import { AssetRegistryService } from '../assets/asset-registry.service';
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
  ) {}

  async getAsset(symbol: string): Promise<Asset> {
    const reg = await this.registry.findBySymbol(symbol);
    if (!reg) throw new NotFoundException(`Unknown symbol: ${symbol}`);
    try {
      return await this.buildAsset(reg);
    } catch (err) {
      throw new BadGatewayException(
        `Failed to build ${reg.symbol}: ${(err as Error).message}`,
      );
    }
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
  async getAssets(): Promise<Asset[]> {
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
    const avgPremium = count
      ? assets.reduce((s, a) => s + a.premiumPct, 0) / count
      : 0;
    return OverviewSchema.parse({
      assetsCount: count,
      avgPremiumPct: round2(avgPremium),
      totalLiquidityUsd: Math.round(
        assets.reduce((s, a) => s + a.liquidityUsd, 0),
      ),
      totalVolume24hUsd: Math.round(
        assets.reduce((s, a) => s + a.volume24hUsd, 0),
      ),
      asOf: new Date().toISOString(),
    });
  }

  private async buildAsset(reg: SupportedAsset): Promise<Asset> {
    const [market, sol, ref] = await Promise.all([
      this.coingecko.getTokenMarket(reg.mint, reg.coingeckoId),
      this.solana.getTokenInfo(reg.mint),
      this.reference.getReference(reg.underlyingSymbol),
    ]);

    // The token may track `multiplier` underlying shares; normalize the
    // reference to the same basis before comparing.
    const multiplier = parseFloat(sol.scaledUiMultiplier) || 1;
    const normalizedReference = ref.price * multiplier;
    const premiumPct = normalizedReference
      ? ((market.tokenPriceUsd - normalizedReference) / normalizedReference) *
        100
      : 0;

    return AssetSchema.parse({
      symbol: reg.symbol,
      name: reg.name,
      underlyingSymbol: reg.underlyingSymbol,
      issuer: reg.issuer,
      chain: reg.chain,
      mint: reg.mint,
      tokenProgram: sol.program,
      tokenPrice: market.tokenPriceUsd,
      referencePrice: round2(normalizedReference),
      premiumPct: round2(premiumPct),
      change24hPct: round2(market.change24hPct),
      liquidityUsd: Math.round(market.liquidityUsd),
      volume24hUsd: Math.round(market.volume24hUsd),
      marketStatus: ref.marketStatus,
      spark: market.spark,
      referenceAsOf: ref.asOf,
    });
  }
}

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
