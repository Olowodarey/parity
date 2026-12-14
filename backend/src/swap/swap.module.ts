import { Module } from '@nestjs/common';
import { ProvidersModule } from '../providers/providers.module';
import { SwapService } from './swap.service';
import { SwapController } from './swap.controller';

@Module({
  imports: [ProvidersModule],
  controllers: [SwapController],
  providers: [SwapService],
  exports: [SwapService],
})
export class SwapModule {}
