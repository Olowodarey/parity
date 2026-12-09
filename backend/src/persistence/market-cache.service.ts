import { Injectable, Logger } from '@nestjs/common';
import { DbService } from './db.service';
import { AssetSchema, type Asset } from '../contract/schemas';

/**
 * Read/write cache of the latest fully-built market row per asset.
 *
 * The background snapshot job upserts here; the market endpoints read from here
 * so the whole discovered universe is served from Postgres (fast, one query)
 * rather than built live per request. DB-only — no provider or market deps — so
 * it stays a leaf in the module graph. Degrades to empty when persistence is off.
 */
@Injectable()
export class MarketCacheService {
  private readonly logger = new Logger(MarketCacheService.name);

  constructor(private readonly db: DbService) {}

  get enabled(): boolean {
    return this.db.enabled;
  }

  async upsert(asset: Asset): Promise<void> {
    if (!this.db.enabled) return;
    await this.db.query(
      `INSERT INTO market_asset (symbol, liquidity_usd, data, updated_at)
       VALUES ($1, $2, $3::jsonb, now())
       ON CONFLICT (symbol) DO UPDATE
         SET liquidity_usd = EXCLUDED.liquidity_usd,
             data = EXCLUDED.data,
             updated_at = now()`,
      [asset.symbol, asset.liquidityUsd, JSON.stringify(asset)],
    );
  }

  /** Latest cached assets, deepest liquidity first. Rows that fail validation
   * (e.g. a stale shape after a contract change) are skipped, not thrown. */
  async listLatest(): Promise<Asset[]> {
    if (!this.db.enabled) return [];
    const rows = await this.db.query<{ data: unknown }>(
      `SELECT data FROM market_asset ORDER BY liquidity_usd DESC`,
    );
    const assets: Asset[] = [];
    for (const r of rows) {
      const parsed = AssetSchema.safeParse(r.data);
      if (parsed.success) assets.push(parsed.data);
    }
    return assets;
  }

  async count(): Promise<number> {
    if (!this.db.enabled) return 0;
    const rows = await this.db.query<{ n: number }>(
      `SELECT count(*)::int AS n FROM market_asset`,
    );
    return rows[0]?.n ?? 0;
  }
}
