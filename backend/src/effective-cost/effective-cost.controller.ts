import { Controller, Get, Query } from '@nestjs/common';
import { EffectiveCostService } from './effective-cost.service';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import {
  CostQuerySchema,
  type CostEstimate,
  type CostQuery,
} from '../contract/schemas';

@Controller('effective-cost')
export class EffectiveCostController {
  constructor(private readonly cost: EffectiveCostService) {}

  @Get('estimate')
  estimate(
    @Query(new ZodValidationPipe(CostQuerySchema)) query: CostQuery,
  ): Promise<CostEstimate> {
    return this.cost.estimate(query.symbol, query.notional);
  }
}
