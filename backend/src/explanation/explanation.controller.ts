import { Controller, Get, Param } from '@nestjs/common';
import { ExplanationService } from './explanation.service';
import type { Explanation } from '../contract/schemas';

@Controller()
export class ExplanationController {
  constructor(private readonly explanation: ExplanationService) {}

  @Get('explanation/:symbol')
  explain(@Param('symbol') symbol: string): Promise<Explanation> {
    return this.explanation.explain(symbol);
  }
}
