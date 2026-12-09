import { Module } from '@nestjs/common';
import { ProvidersModule } from '../providers/providers.module';
import { PersistenceModule } from '../persistence/persistence.module';
import { MarketService } from './market.service';
import { MarketController } from './market.controller';

@Module({
  imports: [ProvidersModule, PersistenceModule],
  controllers: [MarketController],
  providers: [MarketService],
  exports: [MarketService],
})
export class MarketModule {}
