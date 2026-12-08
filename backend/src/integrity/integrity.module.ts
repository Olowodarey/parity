import { Module } from '@nestjs/common';
import { ProvidersModule } from '../providers/providers.module';
import { PersistenceModule } from '../persistence/persistence.module';
import { IntegrityService } from './integrity.service';
import { IntegrityController } from './integrity.controller';

@Module({
  imports: [ProvidersModule, PersistenceModule],
  controllers: [IntegrityController],
  providers: [IntegrityService],
})
export class IntegrityModule {}
