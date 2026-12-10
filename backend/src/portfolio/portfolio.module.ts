import { Module } from '@nestjs/common';
import { ProvidersModule } from '../providers/providers.module';
import { MarketModule } from '../market/market.module';
import { PortfolioService } from './portfolio.service';
import { PortfolioController } from './portfolio.controller';

@Module({
  imports: [ProvidersModule, MarketModule],
  controllers: [PortfolioController],
  providers: [PortfolioService],
})
export class PortfolioModule {}
