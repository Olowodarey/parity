import { Module } from '@nestjs/common';
import { MarketModule } from '../market/market.module';
import { EffectiveCostService } from './effective-cost.service';
import { EffectiveCostController } from './effective-cost.controller';

@Module({
  imports: [MarketModule],
  controllers: [EffectiveCostController],
  providers: [EffectiveCostService],
})
export class EffectiveCostModule {}
