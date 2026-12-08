import { Module } from '@nestjs/common';
import { ProvidersModule } from '../providers/providers.module';
import { PersistenceModule } from '../persistence/persistence.module';
import { HistoricalService } from './historical.service';
import { HistoricalController } from './historical.controller';

@Module({
  imports: [ProvidersModule, PersistenceModule],
  controllers: [HistoricalController],
  providers: [HistoricalService],
})
export class HistoricalModule {}
