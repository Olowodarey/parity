import { Module } from '@nestjs/common';
import { MarketModule } from '../market/market.module';
import { ProvidersModule } from '../providers/providers.module';
import { EffectiveCostService } from './effective-cost.service';
import { EffectiveCostController } from './effective-cost.controller';

@Module({
  imports: [MarketModule, ProvidersModule],
  controllers: [EffectiveCostController],
  providers: [EffectiveCostService],
  exports: [EffectiveCostService],
})
export class EffectiveCostModule {}
