import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { SchedulerRegistry } from '@nestjs/schedule';
import { ConfigService } from '../config/config.service';
import { AssetRegistryService } from '../assets/asset-registry.service';
import { MarketService } from '../market/market.service';
import { MarketCacheService } from '../persistence/market-cache.service';
import { SnapshotService } from '../persistence/snapshot.service';

/**
 * Keeps the market_asset cache warm so the market endpoints can serve the whole
 * discovered universe from Postgres instead of building it live per request.
 *
 * Each tick (re)builds the next MARKET_SNAPSHOT_BATCH assets, rolling a cursor
 * through the universe so every asset is refreshed over a full cycle. Building
 * a small batch at a steady cadence keeps provider usage smooth rather than
 * bursting hundreds of calls on one request. Each built asset is upserted to
 * the cache and recorded as a premium snapshot (fair-value band history). Only
 * runs when persistence is enabled.
 */
@Injectable()
export class MarketCacheScheduler implements OnModuleInit {
  private readonly logger = new Logger(MarketCacheScheduler.name);
  private cursor = 0;

  constructor(
    private readonly config: ConfigService,
    private readonly registry: AssetRegistryService,
    private readonly market: MarketService,
    private readonly cache: MarketCacheService,
    private readonly snapshots: SnapshotService,
    private readonly schedulerRegistry: SchedulerRegistry,
  ) {}

  onModuleInit(): void {
    if (!this.config.persistenceEnabled) return;
    const ms = Math.max(30, this.config.env.POLL_INTERVAL_SECONDS) * 1000;
    const interval = setInterval(() => void this.tick(), ms);
    this.schedulerRegistry.addInterval('market-cache', interval);
    setTimeout(() => void this.tick(), 8000);
    this.logger.log(
      `Market cache warmer: ${this.config.env.MARKET_SNAPSHOT_BATCH} assets / ${ms / 1000}s`,
    );
  }

  async tick(): Promise<void> {
    if (!this.cache.enabled) return;
    const universe = await this.registry.list();
    if (universe.length === 0) return;

    const batch = this.config.env.MARKET_SNAPSHOT_BATCH;
    let built = 0;
    for (let i = 0; i < batch && i < universe.length; i++) {
      const reg = universe[(this.cursor + i) % universe.length];
      try {
        const asset = await this.market.buildOne(reg);
        await this.cache.upsert(asset);
        await this.snapshots.recordSnapshot(asset);
        built++;
      } catch (e) {
        this.logger.warn(
          `cache build skipped ${reg.symbol}: ${(e as Error).message}`,
        );
      }
    }
    this.cursor = (this.cursor + batch) % universe.length;
    const total = await this.cache.count();
    this.logger.log(
      `Market cache: +${built} this tick, ${total} cached, cursor ${this.cursor}/${universe.length}`,
    );
  }
}
