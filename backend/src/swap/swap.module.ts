import { Module } from '@nestjs/common';
import { ProvidersModule } from '../providers/providers.module';
import { SwapService } from './swap.service';
import { SwapController } from './swap.controller';

@Module({
  imports: [ProvidersModule],
  controllers: [SwapController],
  providers: [SwapService],
})
export class SwapModule {}
