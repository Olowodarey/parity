import { Module } from '@nestjs/common';
import { ProvidersModule } from '../providers/providers.module';
import { VenuesService } from './venues.service';
import { VenuesController } from './venues.controller';

@Module({
  imports: [ProvidersModule],
  controllers: [VenuesController],
  providers: [VenuesService],
})
export class VenuesModule {}
