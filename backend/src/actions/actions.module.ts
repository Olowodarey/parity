import { Module } from '@nestjs/common';
import { ProvidersModule } from '../providers/providers.module';
import { SwapModule } from '../swap/swap.module';
import { ActionsService } from './actions.service';
import { ActionsController } from './actions.controller';

@Module({
  imports: [ProvidersModule, SwapModule],
  controllers: [ActionsController],
  providers: [ActionsService],
})
export class ActionsModule {}
