import { Controller, Get, Query } from '@nestjs/common';
import { ArbitrageService } from './arbitrage.service';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import {
  ArbQuerySchema,
  type ArbQuery,
  type ArbScan,
} from '../contract/schemas';

@Controller('arbitrage')
export class ArbitrageController {
  constructor(private readonly arbitrage: ArbitrageService) {}

  @Get()
  scan(
    @Query(new ZodValidationPipe(ArbQuerySchema)) query: ArbQuery,
  ): Promise<ArbScan> {
    return this.arbitrage.scan(query.limit, query.notional, query.minSpread);
  }
}
