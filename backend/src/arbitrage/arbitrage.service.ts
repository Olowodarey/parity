import { Injectable, Logger } from '@nestjs/common';
import { MarketService } from '../market/market.service';
import { VenuesService } from '../venues/venues.service';
import { cached } from '../common/cache';
import {
  ArbScanSchema,
  type ArbOpportunity,
  type ArbScan,
} from '../contract/schemas';

const SCAN_CONCURRENCY = 4;
// Off-chain RWA pools are often near-empty with nonsense prices. A real leg must
// sit within this band of the deepest (trustworthy) venue, and a credible arb
// spread is capped — anything wilder is bad pool data, not an opportunity.
const PLAUSIBLE_MIN_RATIO = 0.5;
const PLAUSIBLE_MAX_RATIO = 2;
const MAX_CREDIBLE_SPREAD_PCT = 40;

/**
 * Cross-chain arbitrage scanner, entirely from CoinGecko.
 *
 * The same tokenized asset trades on several chains at different prices; this
 * scans the most-liquid assets, compares every venue (GeckoTerminal pools per
 * chain), and surfaces the biggest price gaps **between venues that both have
 * enough liquidity to absorb the trade** — so it reports real, tradable
 * dislocations, not thin-pool mirages. Cached briefly; the scan is many
 * provider calls.
 */
@Injectable()
export class ArbitrageService {
  private readonly logger = new Logger(ArbitrageService.name);

  constructor(
    private readonly market: MarketService,
    private readonly venues: VenuesService,
  ) {}

  async scan(
    limit: number,
    notionalUsd: number,
    minSpreadPct: number,
  ): Promise<ArbScan> {
    return cached(
      `arb:${limit}:${notionalUsd}:${minSpreadPct}`,
      3 * 60_000,
      () => this.runScan(limit, notionalUsd, minSpreadPct),
    );
  }

  private async runScan(
    limit: number,
    notionalUsd: number,
    minSpreadPct: number,
  ): Promise<ArbScan> {
    // Most-liquid assets first — explicitly sort (don't rely on list ordering).
    const assets = await this.market.getAssets();
    const candidates = [...assets]
      .sort((a, b) => b.liquidityUsd - a.liquidityUsd)
      .slice(0, limit);

    const found = await mapWithConcurrency(
      candidates,
      SCAN_CONCURRENCY,
      async (asset): Promise<ArbOpportunity | null> => {
        const cmp = await this.venues
          .compare(asset.symbol, notionalUsd)
          .catch(() => null);
        if (!cmp) return null;
        // The deepest-liquidity venue is the trustworthy price anchor.
        const anchor = cmp.venues.find((v) => v.network === cmp.deepestNetwork);
        if (!anchor || anchor.price <= 0) return null;
        // A leg must absorb the trade AND have a price within a plausible band
        // of the anchor — this rejects the near-empty off-chain pools whose
        // prices are stale/broken (e.g. a $1 "gold" pool).
        const legs = cmp.venues.filter(
          (v) =>
            v.sufficientLiquidity &&
            v.price >= anchor.price * PLAUSIBLE_MIN_RATIO &&
            v.price <= anchor.price * PLAUSIBLE_MAX_RATIO,
        );
        if (legs.length < 2) return null;
        const sorted = [...legs].sort((a, b) => a.price - b.price);
        const buy = sorted[0];
        const sell = sorted[sorted.length - 1];
        const spreadPct = ((sell.price - buy.price) / buy.price) * 100;
        if (spreadPct < minSpreadPct || spreadPct > MAX_CREDIBLE_SPREAD_PCT) {
          return null;
        }
        return {
          symbol: asset.symbol,
          name: asset.name,
          buyNetwork: buy.network,
          buyNetworkLabel: buy.networkLabel,
          buyPrice: buy.price,
          sellNetwork: sell.network,
          sellNetworkLabel: sell.networkLabel,
          sellPrice: sell.price,
          spreadPct: round2(spreadPct),
          tradableLiquidityUsd: Math.round(
            Math.min(buy.liquidityUsd, sell.liquidityUsd),
          ),
          venueCount: legs.length,
        };
      },
    );

    const opportunities = found
      .filter((o): o is ArbOpportunity => o !== null)
      .sort((a, b) => b.spreadPct - a.spreadPct);

    this.logger.log(
      `Arb scan: ${candidates.length} scanned, ${opportunities.length} opportunities >= ${minSpreadPct}%`,
    );

    return ArbScanSchema.parse({
      notionalUsd,
      scanned: candidates.length,
      opportunities,
      asOf: new Date().toISOString(),
    });
  }
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** Map with at most `limit` promises in flight, preserving order. */
async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  fn: (item: T) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  const workers = Array.from(
    { length: Math.min(limit, items.length) },
    async () => {
      while (next < items.length) {
        const i = next++;
        results[i] = await fn(items[i]);
      }
    },
  );
  await Promise.all(workers);
  return results;
}
