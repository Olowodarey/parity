import { Body, Controller, Post } from '@nestjs/common';
import { SwapService } from './swap.service';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import {
  CreateSwapSchema,
  type CreateSwap,
  type SwapBuild,
} from '../contract/schemas';

@Controller('swap')
export class SwapController {
  constructor(private readonly swap: SwapService) {}

  @Post('buy')
  buy(
    @Body(new ZodValidationPipe(CreateSwapSchema)) body: CreateSwap,
  ): Promise<SwapBuild> {
    return this.swap.buildBuy(body);
  }
}
