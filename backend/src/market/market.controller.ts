import { Controller, Get, Param } from '@nestjs/common';
import { MarketService } from './market.service';
import type { Asset, Overview, TickerItem } from '../contract/schemas';

@Controller()
export class MarketController {
  constructor(private readonly market: MarketService) {}

  @Get('market/assets')
  getAssets(): Promise<Asset[]> {
    return this.market.getAssets();
  }

  @Get('market/ticker')
  getTicker(): Promise<TickerItem[]> {
    return this.market.getTicker();
  }

  @Get('market/overview')
  getOverview(): Promise<Overview> {
    return this.market.getOverview();
  }

  @Get('premium/:symbol')
  getPremium(@Param('symbol') symbol: string): Promise<Asset> {
    return this.market.getAsset(symbol);
  }
}
