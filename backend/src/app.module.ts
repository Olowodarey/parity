import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from './config/config.module';
import { MarketModule } from './market/market.module';
import { EffectiveCostModule } from './effective-cost/effective-cost.module';
import { IntegrityModule } from './integrity/integrity.module';
import { ExplanationModule } from './explanation/explanation.module';
import { HistoricalModule } from './historical/historical.module';
import { PersistenceModule } from './persistence/persistence.module';
import { MarketCacheModule } from './market-cache/market-cache.module';
import { AlertModule } from './alerts/alert.module';
import { VenuesModule } from './venues/venues.module';
import { ArbitrageModule } from './arbitrage/arbitrage.module';
import { ActionsModule } from './actions/actions.module';
import { PortfolioModule } from './portfolio/portfolio.module';
import { TokenModule } from './token/token.module';
import { SwapModule } from './swap/swap.module';

@Module({
  imports: [
    ConfigModule,
    ScheduleModule.forRoot(),
    MarketModule,
    EffectiveCostModule,
    IntegrityModule,
    ExplanationModule,
    HistoricalModule,
    PersistenceModule,
    MarketCacheModule,
    AlertModule,
    VenuesModule,
    ArbitrageModule,
    ActionsModule,
    PortfolioModule,
    TokenModule,
    SwapModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
