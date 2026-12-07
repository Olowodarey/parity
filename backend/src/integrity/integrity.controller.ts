import { Controller, Get, Param } from '@nestjs/common';
import { IntegrityService } from './integrity.service';
import type { CorporateAction, SolanaAsset } from '../contract/schemas';

@Controller()
export class IntegrityController {
  constructor(private readonly integrity: IntegrityService) {}

  @Get('corporate-actions/:symbol')
  getCorporateAction(
    @Param('symbol') symbol: string,
  ): Promise<CorporateAction> {
    return this.integrity.getCorporateAction(symbol);
  }

  @Get('solana/asset/:mint')
  getSolanaAsset(@Param('mint') mint: string): Promise<SolanaAsset> {
    return this.integrity.getSolanaAsset(mint);
  }
}
