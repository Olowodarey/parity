import { Module } from '@nestjs/common';
import { ProvidersModule } from '../providers/providers.module';
import { HistoricalService } from './historical.service';
import { HistoricalController } from './historical.controller';

@Module({
  imports: [ProvidersModule],
  controllers: [HistoricalController],
  providers: [HistoricalService],
})
export class HistoricalModule {}
