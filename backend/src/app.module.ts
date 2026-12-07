import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from './config/config.module';
import { MarketModule } from './market/market.module';
import { EffectiveCostModule } from './effective-cost/effective-cost.module';
import { IntegrityModule } from './integrity/integrity.module';

@Module({
  imports: [ConfigModule, MarketModule, EffectiveCostModule, IntegrityModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
