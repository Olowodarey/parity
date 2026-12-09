import { Module } from '@nestjs/common';
import { MarketModule } from '../market/market.module';
import { PersistenceModule } from '../persistence/persistence.module';
import { ProvidersModule } from '../providers/providers.module';
import { MarketCacheScheduler } from './market-cache.scheduler';

/**
 * Owns the background job that fills the market cache. Imports both the market
 * builder and the persistence layer; nothing imports this module, so the graph
 * stays acyclic (PersistenceModule → MarketModule → MarketCacheModule).
 */
@Module({
  imports: [MarketModule, PersistenceModule, ProvidersModule],
  providers: [MarketCacheScheduler],
})
export class MarketCacheModule {}
