import { Controller, Get, Param } from '@nestjs/common';
import { HistoricalService } from './historical.service';
import type { Historical } from '../contract/schemas';

@Controller()
export class HistoricalController {
  constructor(private readonly historical: HistoricalService) {}

  @Get('historical/:symbol')
  getHistory(@Param('symbol') symbol: string): Promise<Historical> {
    return this.historical.getHistory(symbol);
  }
}
