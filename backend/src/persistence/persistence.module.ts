import { Module } from '@nestjs/common';
import { DbService } from './db.service';
import { SnapshotService } from './snapshot.service';
import { MarketCacheService } from './market-cache.service';

/**
 * Database layer only (no provider/market deps), so it stays a leaf in the
 * module graph. The background job that fills these tables lives in
 * MarketCacheModule, which imports both this and MarketModule.
 */
@Module({
  providers: [DbService, SnapshotService, MarketCacheService],
  exports: [DbService, SnapshotService, MarketCacheService],
})
export class PersistenceModule {}
