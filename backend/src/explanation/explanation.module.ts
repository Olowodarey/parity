import { Module } from '@nestjs/common';
import { MarketModule } from '../market/market.module';
import { ExplanationService } from './explanation.service';
import { ExplanationController } from './explanation.controller';

@Module({
  imports: [MarketModule],
  controllers: [ExplanationController],
  providers: [ExplanationService],
})
export class ExplanationModule {}
