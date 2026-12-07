import { Module } from '@nestjs/common';
import { ProvidersModule } from '../providers/providers.module';
import { IntegrityService } from './integrity.service';
import { IntegrityController } from './integrity.controller';

@Module({
  imports: [ProvidersModule],
  controllers: [IntegrityController],
  providers: [IntegrityService],
})
export class IntegrityModule {}
