import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { SchedulerRegistry } from '@nestjs/schedule';
import { ConfigService } from '../config/config.service';
import { MarketService } from '../market/market.service';
import { SnapshotService } from './snapshot.service';

/**
 * Periodically records a premium snapshot for every supported asset, building
 * the history the fair-value band is computed from. Only runs when persistence
 * is enabled; no-ops otherwise.
 */
@Injectable()
export class SnapshotScheduler implements OnModuleInit {
  private readonly logger = new Logger(SnapshotScheduler.name);

  constructor(
    private readonly config: ConfigService,
    private readonly market: MarketService,
    private readonly snapshots: SnapshotService,
    private readonly registry: SchedulerRegistry,
  ) {}

  onModuleInit(): void {
    if (!this.config.persistenceEnabled) return;
    const ms = Math.max(15, this.config.env.POLL_INTERVAL_SECONDS) * 1000;
    const interval = setInterval(() => void this.capture(), ms);
    this.registry.addInterval('premium-snapshots', interval);
    // First capture shortly after boot (once providers are warm).
    setTimeout(() => void this.capture(), 5000);
    this.logger.log(`Premium snapshot scheduler every ${ms / 1000}s`);
  }

  async capture(): Promise<void> {
    if (!this.snapshots.enabled) return;
    try {
      const assets = await this.market.getAssets();
      for (const a of assets) await this.snapshots.recordSnapshot(a);
      this.logger.log(`Recorded ${assets.length} premium snapshot(s)`);
    } catch (e) {
      this.logger.warn(`Snapshot capture failed: ${(e as Error).message}`);
    }
  }
}
