import { Controller, Get, Param } from '@nestjs/common';
import { PortfolioService } from './portfolio.service';
import type { Portfolio } from '../contract/schemas';

@Controller('portfolio')
export class PortfolioController {
  constructor(private readonly portfolio: PortfolioService) {}

  @Get(':owner')
  get(@Param('owner') owner: string): Promise<Portfolio> {
    return this.portfolio.getPortfolio(owner);
  }
}
