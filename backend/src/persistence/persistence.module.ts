import { Module } from '@nestjs/common';
import { MarketModule } from '../market/market.module';
import { DbService } from './db.service';
import { SnapshotService } from './snapshot.service';
import { SnapshotScheduler } from './snapshot.scheduler';

@Module({
  imports: [MarketModule],
  providers: [DbService, SnapshotService, SnapshotScheduler],
  exports: [DbService, SnapshotService],
})
export class PersistenceModule {}
