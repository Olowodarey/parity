import { Injectable } from '@nestjs/common';
import { MarketService } from '../market/market.service';
import { CostEstimateSchema, type CostEstimate } from '../contract/schemas';

/**
 * Effective-cost model: a transparent approximation where price impact scales
 * with trade size relative to pool liquidity, plus a representative fee. This is
 * an ESTIMATE for illustration, not a guaranteed execution quote.
 */
@Injectable()
export class EffectiveCostService {
  constructor(private readonly market: MarketService) {}

  async estimate(symbol: string, notionalUsd: number): Promise<CostEstimate> {
    const asset = await this.market.getAsset(symbol);
    const poolLiquidityUsd = asset.liquidityUsd;

    const depthRatio =
      poolLiquidityUsd > 0 ? Math.min(notionalUsd / poolLiquidityUsd, 1) : 0;
    const priceImpactPct = Math.min(Math.sqrt(depthRatio) * 6.5, 12);
    const feesPct = 0.3;

    const avgExecutionPrice =
      asset.tokenPrice * (1 + (priceImpactPct + feesPct) / 100);
    const effectivePremiumPct = asset.referencePrice
      ? ((avgExecutionPrice - asset.referencePrice) / asset.referencePrice) *
        100
      : 0;

    return CostEstimateSchema.parse({
      symbol: asset.symbol,
      notionalUsd,
      referencePrice: asset.referencePrice,
      tokenPrice: asset.tokenPrice,
      headlinePremiumPct: asset.premiumPct,
      priceImpactPct: round2(priceImpactPct),
      feesPct,
      avgExecutionPrice: round2(avgExecutionPrice),
      effectivePremiumPct: round2(effectivePremiumPct),
      poolLiquidityUsd,
    });
  }
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
