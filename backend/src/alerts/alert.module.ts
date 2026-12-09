import { Module } from '@nestjs/common';
import { PersistenceModule } from '../persistence/persistence.module';
import { EffectiveCostModule } from '../effective-cost/effective-cost.module';
import { AlertService } from './alert.service';
import { AlertScheduler } from './alert.scheduler';
import { AlertController } from './alert.controller';

@Module({
  imports: [PersistenceModule, EffectiveCostModule],
  controllers: [AlertController],
  providers: [AlertService, AlertScheduler],
  exports: [AlertService],
})
export class AlertModule {}
