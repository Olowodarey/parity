import {
  BadGatewayException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CoinGeckoService } from '../providers/coingecko.service';
import { SnapshotService } from '../persistence/snapshot.service';
import { AssetRegistryService } from '../assets/asset-registry.service';
import { HistoricalSchema, type Historical } from '../contract/schemas';

/**
 * Token price history from on-chain OHLCV, with simple range stats.
 *
 * Note: this is the token's own price history. A premium fair-value band (the
 * distribution of premium vs reference over time) additionally needs stored
 * premium snapshots — that arrives with the persistence layer.
 */
@Injectable()
export class HistoricalService {
  constructor(
    private readonly coingecko: CoinGeckoService,
    private readonly snapshots: SnapshotService,
    private readonly registry: AssetRegistryService,
  ) {}

  async getHistory(symbol: string, days = 90): Promise<Historical> {
    const reg = await this.registry.findBySymbol(symbol);
    if (!reg) throw new NotFoundException(`Unknown symbol: ${symbol}`);

    const [points, premiumBand] = await Promise.all([
      this.coingecko.getPriceHistory(reg.mint, days),
      this.snapshots.getPremiumBand(reg.symbol),
    ]);
    if (points.length === 0) {
      throw new BadGatewayException(
        `No price history available for ${reg.symbol}`,
      );
    }

    const closes = points.map((p) => p.close);
    return HistoricalSchema.parse({
      symbol: reg.symbol,
      points,
      low: round2(Math.min(...closes)),
      high: round2(Math.max(...closes)),
      avg: round2(closes.reduce((s, c) => s + c, 0) / closes.length),
      premiumBand,
      asOf: new Date().toISOString(),
    });
  }
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
