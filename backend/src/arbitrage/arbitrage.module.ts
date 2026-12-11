import { Module } from '@nestjs/common';
import { MarketModule } from '../market/market.module';
import { VenuesModule } from '../venues/venues.module';
import { ArbitrageService } from './arbitrage.service';
import { ArbitrageController } from './arbitrage.controller';

@Module({
  imports: [MarketModule, VenuesModule],
  controllers: [ArbitrageController],
  providers: [ArbitrageService],
})
export class ArbitrageModule {}
