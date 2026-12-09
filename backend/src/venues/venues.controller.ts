import { Controller, Get, Param, Query } from '@nestjs/common';
import { VenuesService } from './venues.service';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import {
  VenueQuerySchema,
  type VenueComparison,
  type VenueQuery,
} from '../contract/schemas';

@Controller('venues')
export class VenuesController {
  constructor(private readonly venues: VenuesService) {}

  @Get(':symbol')
  compare(
    @Param('symbol') symbol: string,
    @Query(new ZodValidationPipe(VenueQuerySchema)) query: VenueQuery,
  ): Promise<VenueComparison> {
    return this.venues.compare(symbol, query.notional);
  }
}
