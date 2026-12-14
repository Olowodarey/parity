import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import {
  ActionsService,
  type ActionGetResponse,
  type ActionPostResponse,
} from './actions.service';

const MAX_AMOUNT = 100_000;

@Controller()
export class ActionsController {
  constructor(private readonly actions: ActionsService) {}

  /** Blink registry mapping (optional but conventional). */
  @Get('actions.json')
  rules() {
    return {
      rules: [{ pathPattern: '/actions/buy/*', apiPath: '/actions/buy/*' }],
    };
  }

  @Get('actions/buy/:symbol')
  get(@Param('symbol') symbol: string): Promise<ActionGetResponse> {
    return this.actions.buildGet(symbol);
  }

  @Post('actions/buy/:symbol')
  post(
    @Param('symbol') symbol: string,
    @Query('amount') amount: string,
    @Body('account') account: string,
  ): Promise<ActionPostResponse> {
    if (!account || typeof account !== 'string') {
      throw new BadRequestException('Missing wallet account');
    }
    const amountUsd = Number(amount);
    if (
      !Number.isFinite(amountUsd) ||
      amountUsd <= 0 ||
      amountUsd > MAX_AMOUNT
    ) {
      throw new BadRequestException('Invalid USDC amount');
    }
    return this.actions.buildPost(symbol, account, amountUsd);
  }
}
