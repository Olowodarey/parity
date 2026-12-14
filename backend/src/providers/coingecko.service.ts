import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '../config/config.service';
import { fetchJson } from '../common/http';
import { cached } from '../common/cache';

export interface TokenMarket {
  tokenPriceUsd: number;
  change24hPct: number;
  volume24hUsd: number;
  liquidityUsd: number;
  poolAddress: string;
  spark: number[];
  /** CoinGecko-hosted logo for the asset (company/token image), null if none. */
  imageUrl: string | null;
}

/** A token discovered from the CoinGecko coin list, with its Solana mint. */
export interface CatalogToken {
  coingeckoId: string;
  symbol: string;
  name: string;
  mint: string;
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

  /**
   * Consolidated market view: price, 24h change/volume, liquidity, sparkline.
   *
   * Price/24h change/volume come from the standard CoinGecko `/coins/{id}`
   * endpoint when a `coinId` is configured for the asset, otherwise from the
   * on-chain token. Pool liquidity and the sparkline always come from the
   * on-chain pool (best effort; degrade to 0 / flat if the pool isn't indexed).
   */
  async getTokenMarket(mint: string, coinId?: string): Promise<TokenMarket> {
    // Cache + in-flight de-dup so a burst (e.g. /market/assets building 6 assets)
    // doesn't fire the same upstream calls repeatedly and trip rate limits.
    return cached(`cg:market:${mint}:${coinId ?? ''}`, 30_000, () =>
      this.loadTokenMarket(mint, coinId),
    );
  }

  private async loadTokenMarket(
    mint: string,
    coinId?: string,
  ): Promise<TokenMarket> {
    const pool = await this.getTopPool(mint).catch((e) => {
      this.logger.warn(
        `Pool lookup failed for ${mint}: ${(e as Error).message}`,
      );
      return {
        poolAddress: '',
        liquidityUsd: 0,
        change24hPct: 0,
        volume24hUsd: 0,
        priceUsd: 0,
      };
    });

    let tokenPriceUsd: number;
    let change24hPct: number;
    let volume24hUsd: number;
    let imageUrl: string | null;
    if (coinId) {
      const coin = await this.getCoinMarket(coinId);
      tokenPriceUsd = coin.tokenPriceUsd || pool.priceUsd;
      change24hPct = coin.change24hPct;
      volume24hUsd = coin.volume24hUsd || pool.volume24hUsd;
      imageUrl = coin.imageUrl;
    } else {
      const token = await this.getOnchainToken(mint);
      tokenPriceUsd = token.priceUsd || pool.priceUsd;
      change24hPct = pool.change24hPct;
      volume24hUsd = token.volume24hUsd || pool.volume24hUsd;
      imageUrl = token.imageUrl;
    }

    const spark = pool.poolAddress
      ? await this.getSparkline(pool.poolAddress)
      : [];

    return {
      tokenPriceUsd,
      change24hPct,
      volume24hUsd,
      liquidityUsd: pool.liquidityUsd,
      poolAddress: pool.poolAddress,
      spark: spark.length >= 2 ? spark : [tokenPriceUsd, tokenPriceUsd],
      imageUrl,
    };
  }

  /**
   * Standard CoinGecko coin market data: GET /coins/{id}. Reads the nested
   * `market_data` shape (current_price.usd, total_volume.usd,
   * price_change_percentage_24h, market_cap.usd).
   */
  private async getCoinMarket(coinId: string) {
    const raw = await fetchJson<{
      image?: { large?: unknown; small?: unknown; thumb?: unknown };
      market_data?: {
        current_price?: Record<string, unknown>;
        total_volume?: Record<string, unknown>;
        market_cap?: Record<string, unknown>;
        price_change_percentage_24h?: unknown;
      };
    }>(
      this.url(
        `/coins/${coinId}?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false&sparkline=false`,
      ),
      { headers: this.headers() },
      this.config.env.HTTP_TIMEOUT_MS,
    );

    const md = raw.market_data ?? {};
    return {
      tokenPriceUsd: num(md.current_price?.usd),
      volume24hUsd: num(md.total_volume?.usd),
      change24hPct: num(md.price_change_percentage_24h),
      marketCapUsd: num(md.market_cap?.usd),
      imageUrl: str(raw.image?.large ?? raw.image?.small ?? raw.image?.thumb),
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
      imageUrl: str(a.image_url),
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

  /**
   * Discover tokenized RWA by scanning the full CoinGecko coin list for a
   * name/id match and keeping those that have a Solana mint.
   *
   * One call to `/coins/list?include_platform=true` yields id, symbol, name and
   * the on-chain address per platform, so we get the mint without an N+1
   * per-coin lookup. The result is cached for hours — the catalog changes
   * rarely. `match` is a comma-separated list of case-insensitive terms (the
   * tokenized-stock/RWA issuers); a token matching any term is kept. Isolated
   * here so it can be corrected against the live catalog.
   */
  async discoverSolanaTokens(match: string): Promise<CatalogToken[]> {
    return cached(`cg:catalog:${match.toLowerCase()}`, 6 * 60 * 60 * 1000, () =>
      this.loadCatalog(match),
    );
  }

  private async loadCatalog(match: string): Promise<CatalogToken[]> {
    const raw = await fetchJson<
      Array<{
        id?: string;
        symbol?: string;
        name?: string;
        platforms?: Record<string, string | null>;
      }>
    >(
      this.url('/coins/list?include_platform=true'),
      { headers: this.headers() },
      // The full coin list is multi-MB and can take ~30s; use its own timeout.
      this.config.env.COINGECKO_CATALOG_TIMEOUT_MS,
      // Retry the big discovery call: it's cached for hours, and on a flaky
      // network a connection blip shouldn't drop the whole universe. The
      // registry also short-caches a fallback so it self-heals regardless.
      2,
    );

    const needles = match
      .toLowerCase()
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const out: CatalogToken[] = [];
    for (const c of raw) {
      const id = (typeof c.id === 'string' ? c.id : '').toLowerCase();
      const name = typeof c.name === 'string' ? c.name : '';
      const hay = `${id} ${name.toLowerCase()}`;
      if (!needles.some((n) => hay.includes(n))) {
        continue;
      }
      const mint = c.platforms?.solana;
      if (typeof mint !== 'string' || mint.length === 0) continue;
      out.push({
        coingeckoId: id,
        symbol: typeof c.symbol === 'string' ? c.symbol : '',
        name,
        mint,
      });
    }
    return out;
  }

  /** A coin's on-chain addresses per platform, from `/coins/{id}` platforms. */
  async getCoinPlatforms(coinId: string): Promise<Record<string, string>> {
    return cached(`cg:platforms:${coinId}`, 6 * 60 * 60 * 1000, async () => {
      const raw = await fetchJson<{
        platforms?: Record<string, string | null>;
      }>(
        this.url(
          `/coins/${coinId}?localization=false&tickers=false&market_data=false&community_data=false&developer_data=false&sparkline=false`,
        ),
        { headers: this.headers() },
        this.config.env.HTTP_TIMEOUT_MS,
      );
      const out: Record<string, string> = {};
      for (const [platform, addr] of Object.entries(raw.platforms ?? {})) {
        if (typeof addr === 'string' && addr.length > 0) out[platform] = addr;
      }
      return out;
    });
  }

  /**
   * A token's trading picture on one network: deepest-pool price, total
   * liquidity across its pools, pool count and 24h volume. Returns null when the
   * token has no indexed pools on that network. All from GeckoTerminal.
   */
  async getTokenVenue(
    network: string,
    address: string,
  ): Promise<{
    priceUsd: number;
    liquidityUsd: number;
    poolCount: number;
    volume24hUsd: number;
  } | null> {
    return cached(`cg:venue:${network}:${address}`, 30_000, async () => {
      const raw = await fetchJson<{
        data?: Array<{ attributes?: Record<string, unknown> }>;
      }>(
        this.url(`/onchain/networks/${network}/tokens/${address}/pools`),
        { headers: this.headers() },
        this.config.env.HTTP_TIMEOUT_MS,
      );
      const pools = (raw.data ?? []).map((p) => p.attributes ?? {});
      if (pools.length === 0) return null;
      const sorted = pools
        .slice()
        .sort((a, b) => num(b.reserve_in_usd) - num(a.reserve_in_usd));
      const liquidityUsd = pools.reduce((s, p) => s + num(p.reserve_in_usd), 0);
      const volume24hUsd = pools.reduce(
        (s, p) => s + num((p.volume_usd as Record<string, unknown>)?.h24),
        0,
      );
      return {
        priceUsd: num(sorted[0].base_token_price_usd),
        liquidityUsd,
        poolCount: pools.length,
        volume24hUsd,
      };
    });
  }

  /** Token trust/safety + holder data from GeckoTerminal `/tokens/{addr}/info`. */
  async getOnchainTokenInfo(
    network: string,
    address: string,
  ): Promise<{
    gtScore: number | null;
    gtVerified: boolean;
    holdersCount: number | null;
    top10Pct: number | null;
    isHoneypot: boolean | null;
    mintAuthority: string | null;
    freezeAuthority: string | null;
    name: string;
    symbol: string;
  } | null> {
    return cached(
      `cg:tokeninfo:${network}:${address}`,
      5 * 60_000,
      async () => {
        const raw = await fetchJson<{
          data?: { attributes?: Record<string, unknown> };
        }>(
          this.url(`/onchain/networks/${network}/tokens/${address}/info`),
          { headers: this.headers() },
          this.config.env.HTTP_TIMEOUT_MS,
        );
        const a = raw.data?.attributes;
        if (!a) return null;
        const holders = a.holders as
          | { count?: number; distribution_percentage?: { top_10?: unknown } }
          | undefined;
        const top10 = Number(holders?.distribution_percentage?.top_10);
        return {
          gtScore: Number.isFinite(Number(a.gt_score))
            ? Number(a.gt_score)
            : null,
          gtVerified: a.gt_verified === true,
          holdersCount:
            typeof holders?.count === 'number' ? holders.count : null,
          top10Pct: Number.isFinite(top10) ? top10 : null,
          isHoneypot: typeof a.is_honeypot === 'boolean' ? a.is_honeypot : null,
          mintAuthority:
            typeof a.mint_authority === 'string' ? a.mint_authority : null,
          freezeAuthority:
            typeof a.freeze_authority === 'string' ? a.freeze_authority : null,
          name: typeof a.name === 'string' ? a.name : '',
          symbol: typeof a.symbol === 'string' ? a.symbol : '',
        };
      },
    );
  }

  /** 24h trade activity on a token's deepest pool (buys/sells/traders). */
  async getTokenActivity(
    network: string,
    address: string,
  ): Promise<{
    buys: number;
    sells: number;
    buyers: number;
    sellers: number;
    uniqueTraders: number;
  } | null> {
    return cached(`cg:activity:${network}:${address}`, 30_000, async () => {
      const raw = await fetchJson<{
        data?: Array<{ attributes?: Record<string, unknown> }>;
      }>(
        this.url(`/onchain/networks/${network}/tokens/${address}/pools`),
        { headers: this.headers() },
        this.config.env.HTTP_TIMEOUT_MS,
      );
      const top = (raw.data ?? [])
        .map((p) => p.attributes ?? {})
        .sort((a, b) => num(b.reserve_in_usd) - num(a.reserve_in_usd))[0];
      const h24 = (
        top?.transactions as { h24?: Record<string, unknown> } | undefined
      )?.h24;
      if (!h24) return null;
      return {
        buys: num(h24.buys),
        sells: num(h24.sells),
        buyers: num(h24.buyers),
        sellers: num(h24.sellers),
        uniqueTraders: num(h24.unique_traders),
      };
    });
  }

  /** Daily token price history (timestamp + close) from the deepest pool's OHLCV. */
  async getPriceHistory(
    mint: string,
    limit = 90,
  ): Promise<{ t: number; close: number }[]> {
    const pool = await this.getTopPool(mint).catch(() => null);
    if (!pool?.poolAddress) return [];
    const raw = await fetchJson<{
      data?: { attributes?: { ohlcv_list?: number[][] } };
    }>(
      this.url(
        `/onchain/networks/solana/pools/${pool.poolAddress}/ohlcv/day?limit=${limit}`,
      ),
      { headers: this.headers() },
      this.config.env.HTTP_TIMEOUT_MS,
    );
    const list = raw.data?.attributes?.ohlcv_list ?? [];
    return list
      .slice()
      .sort((a, b) => a[0] - b[0])
      .map((r) => ({ t: r[0], close: num(r[4]) }))
      .filter((p) => p.close > 0);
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

/** A usable http(s) image URL, or null. Filters GeckoTerminal's "missing.png". */
function str(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const v = value.trim();
  if (!/^https?:\/\//i.test(v) || /missing\.png$/i.test(v)) return null;
  return v;
}
