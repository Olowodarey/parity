import { Injectable, Logger } from '@nestjs/common';
import { MarketService } from '../market/market.service';
import { JupiterService } from '../providers/jupiter.service';
import { SolanaService } from '../providers/solana.service';
import {
  CostEstimateSchema,
  type Asset,
  type CostEstimate,
} from '../contract/schemas';

/**
 * Estimates the real cost of buying a tokenized equity at a given size.
 *
 * Primary path: a live Jupiter route quote (USDC -> token) gives the output
 * amount across real Solana liquidity, from which the average execution price
 * and effective premium are derived — no hand-rolled AMM math. If Jupiter has
 * no route or is unreachable, it falls back to a transparent price-impact model
 * and marks the estimate's `source` accordingly, so the caller never mistakes
 * one for the other.
 */
@Injectable()
export class EffectiveCostService {
  private readonly logger = new Logger(EffectiveCostService.name);

  constructor(
    private readonly market: MarketService,
    private readonly jupiter: JupiterService,
    private readonly solana: SolanaService,
  ) {}

  async estimate(symbol: string, notionalUsd: number): Promise<CostEstimate> {
    const asset = await this.market.getAsset(symbol);
    try {
      return await this.fromJupiter(asset, notionalUsd);
    } catch (err) {
      this.logger.warn(
        `Jupiter quote failed for ${symbol}; using model: ${(err as Error).message}`,
      );
      return this.fromModel(asset, notionalUsd);
    }
  }

  private async fromJupiter(
    asset: Asset,
    notionalUsd: number,
  ): Promise<CostEstimate> {
    const [quote, sol] = await Promise.all([
      this.jupiter.quoteBuy(asset.mint, notionalUsd),
      this.solana.getTokenInfo(asset.mint),
    ]);

    const tokensReceived = Number(quote.outAmount) / 10 ** sol.decimals;
    if (!Number.isFinite(tokensReceived) || tokensReceived <= 0) {
      throw new Error('Jupiter quote produced no tokens');
    }

    const avgExecutionPrice = notionalUsd / tokensReceived;
    // Jupiter reports price impact as a fraction (0.0012 = 0.12%).
    const priceImpactPct = Math.max(0, quote.priceImpactPct * 100);
    // Premium vs reference only when the equity reference is available.
    const effectivePremiumPct =
      asset.referencePrice != null && asset.referencePrice !== 0
        ? round2(
            ((avgExecutionPrice - asset.referencePrice) /
              asset.referencePrice) *
              100,
          )
        : null;
    // Total execution cost over the mid price, minus impact, is attributed to fees/spread.
    const totalOverMidPct = asset.tokenPrice
      ? ((avgExecutionPrice - asset.tokenPrice) / asset.tokenPrice) * 100
      : 0;
    const feesPct = Math.max(0, totalOverMidPct - priceImpactPct);

    return CostEstimateSchema.parse({
      symbol: asset.symbol,
      notionalUsd,
      referencePrice: asset.referencePrice,
      tokenPrice: asset.tokenPrice,
      headlinePremiumPct: asset.premiumPct,
      priceImpactPct: round2(priceImpactPct),
      feesPct: round2(feesPct),
      avgExecutionPrice: round2(avgExecutionPrice),
      effectivePremiumPct,
      poolLiquidityUsd: asset.liquidityUsd,
      source: 'jupiter',
    });
  }

  /** Fallback: price impact scales with trade size vs pool liquidity. An estimate, not a quote. */
  private fromModel(asset: Asset, notionalUsd: number): CostEstimate {
    const poolLiquidityUsd = asset.liquidityUsd;
    const depthRatio =
      poolLiquidityUsd > 0 ? Math.min(notionalUsd / poolLiquidityUsd, 1) : 0;
    const priceImpactPct = Math.min(Math.sqrt(depthRatio) * 6.5, 12);
    const feesPct = 0.3;
    const avgExecutionPrice =
      asset.tokenPrice * (1 + (priceImpactPct + feesPct) / 100);
    const effectivePremiumPct =
      asset.referencePrice != null && asset.referencePrice !== 0
        ? round2(
            ((avgExecutionPrice - asset.referencePrice) /
              asset.referencePrice) *
              100,
          )
        : null;

    return CostEstimateSchema.parse({
      symbol: asset.symbol,
      notionalUsd,
      referencePrice: asset.referencePrice,
      tokenPrice: asset.tokenPrice,
      headlinePremiumPct: asset.premiumPct,
      priceImpactPct: round2(priceImpactPct),
      feesPct,
      avgExecutionPrice: round2(avgExecutionPrice),
      effectivePremiumPct,
      poolLiquidityUsd,
      source: 'model',
    });
  }
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
