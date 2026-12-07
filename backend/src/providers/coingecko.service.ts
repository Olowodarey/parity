import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '../config/config.service';
import { fetchJson } from '../common/http';

export interface TokenMarket {
  tokenPriceUsd: number;
  change24hPct: number;
  volume24hUsd: number;
  liquidityUsd: number;
  poolAddress: string;
  spark: number[];
}

/**
 * CoinGecko Onchain (GeckoTerminal) integration for Solana tokens.
 *
 * Endpoints (CoinGecko Pro `/onchain` namespace):
 *   GET /onchain/networks/solana/tokens/{mint}
 *   GET /onchain/networks/solana/tokens/{mint}/pools
 *   GET /onchain/networks/solana/pools/{pool}/ohlcv/{timeframe}
 *
 * Response mappings follow the documented GeckoTerminal attribute shapes. They
 * are read defensively (Number()/fallbacks) so a missing optional field degrades
 * rather than throwing.
 */
@Injectable()
export class CoinGeckoService {
  private readonly logger = new Logger(CoinGeckoService.name);

  constructor(private readonly config: ConfigService) {}

  private headers(): Record<string, string> {
    const key = this.config.requireCoingeckoKey();
    return {
      accept: 'application/json',
      [this.config.env.COINGECKO_API_KEY_HEADER]: key,
    };
  }

  private url(path: string): string {
    return `${this.config.env.COINGECKO_API_BASE}${path}`;
  }

  /** Consolidated market view for a mint: price, 24h change/volume, liquidity, sparkline. */
  async getTokenMarket(mint: string): Promise<TokenMarket> {
    const [token, pool] = await Promise.all([
      this.getOnchainToken(mint),
      this.getTopPool(mint),
    ]);
    const spark = pool.poolAddress
      ? await this.getSparkline(pool.poolAddress)
      : [];

    return {
      tokenPriceUsd: token.priceUsd || pool.priceUsd,
      change24hPct: pool.change24hPct,
      volume24hUsd: token.volume24hUsd || pool.volume24hUsd,
      liquidityUsd: pool.liquidityUsd || token.totalReserveUsd,
      poolAddress: pool.poolAddress,
      spark:
        spark.length >= 2
          ? spark
          : [token.priceUsd || pool.priceUsd, token.priceUsd || pool.priceUsd],
    };
  }

  private async getOnchainToken(mint: string) {
    const raw = await fetchJson<{
      data?: { attributes?: Record<string, unknown> };
    }>(
      this.url(`/onchain/networks/solana/tokens/${mint}`),
      { headers: this.headers() },
      this.config.env.HTTP_TIMEOUT_MS,
    );

    const a = raw.data?.attributes ?? {};
    return {
      priceUsd: num(a.price_usd),
      volume24hUsd: num((a.volume_usd as Record<string, unknown>)?.h24),
      totalReserveUsd: num(a.total_reserve_in_usd),
    };
  }

  private async getTopPool(mint: string) {
    const raw = await fetchJson<{
      data?: Array<{ attributes?: Record<string, unknown> }>;
    }>(
      this.url(`/onchain/networks/solana/tokens/${mint}/pools`),
      { headers: this.headers() },
      this.config.env.HTTP_TIMEOUT_MS,
    );

    const pools = raw.data ?? [];
    // Deepest pool by USD reserve is the most representative.
    const best = pools
      .map((p) => p.attributes ?? {})
      .sort((x, y) => num(y.reserve_in_usd) - num(x.reserve_in_usd))[0];

    if (!best) {
      return {
        poolAddress: '',
        liquidityUsd: 0,
        change24hPct: 0,
        volume24hUsd: 0,
        priceUsd: 0,
      };
    }
    return {
      poolAddress: typeof best.address === 'string' ? best.address : '',
      liquidityUsd: num(best.reserve_in_usd),
      change24hPct: num(
        (best.price_change_percentage as Record<string, unknown>)?.h24,
      ),
      volume24hUsd: num((best.volume_usd as Record<string, unknown>)?.h24),
      priceUsd: num(best.base_token_price_usd),
    };
  }

  private async getSparkline(
    poolAddress: string,
    limit = 12,
  ): Promise<number[]> {
    try {
      const raw = await fetchJson<{
        data?: { attributes?: { ohlcv_list?: number[][] } };
      }>(
        this.url(
          `/onchain/networks/solana/pools/${poolAddress}/ohlcv/day?limit=${limit}`,
        ),
        { headers: this.headers() },
        this.config.env.HTTP_TIMEOUT_MS,
      );
      const list = raw.data?.attributes?.ohlcv_list ?? [];
      // ohlcv_list rows are [timestamp, open, high, low, close, volume], newest first.
      return list
        .slice()
        .sort((x, y) => x[0] - y[0])
        .map((row) => num(row[4]))
        .filter((n) => n > 0);
    } catch (err) {
      this.logger.warn(
        `OHLCV sparkline unavailable for pool ${poolAddress}: ${(err as Error).message}`,
      );
      return [];
    }
  }
}

function num(value: unknown): number {
  const n = typeof value === 'number' ? value : parseFloat(String(value));
  return Number.isFinite(n) ? n : 0;
}
