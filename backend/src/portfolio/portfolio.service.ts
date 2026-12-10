import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { SolanaService } from '../providers/solana.service';
import { AssetRegistryService } from '../assets/asset-registry.service';
import { MarketService } from '../market/market.service';
import {
  PortfolioSchema,
  type Portfolio,
  type PortfolioHolding,
} from '../contract/schemas';

const BASE58 = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const EXIT_FEES_PCT = 0.3;

/**
 * A connected Solana wallet's tokenized-stock positions.
 *
 * Reads the wallet's token balances over Solana RPC, keeps those that match a
 * known xStock (by mint), and prices each from CoinGecko — mark-to-market value
 * plus the realizable exit value after price impact at the position's size (the
 * "what you'd actually get" number, from pool depth). CoinGecko data applied to
 * the user's real on-chain holdings.
 */
@Injectable()
export class PortfolioService {
  private readonly logger = new Logger(PortfolioService.name);

  constructor(
    private readonly solana: SolanaService,
    private readonly registry: AssetRegistryService,
    private readonly market: MarketService,
  ) {}

  async getPortfolio(owner: string): Promise<Portfolio> {
    if (!BASE58.test(owner)) {
      throw new BadRequestException('Not a valid Solana wallet address');
    }

    const balances = await this.solana.getTokenAccounts(owner);

    // Keep only balances that are a known tokenized stock, summed per mint.
    const unitsByMint = new Map<string, number>();
    for (const b of balances) {
      const reg = await this.registry.findByMint(b.mint);
      if (reg)
        unitsByMint.set(b.mint, (unitsByMint.get(b.mint) ?? 0) + b.uiAmount);
    }

    const holdings: PortfolioHolding[] = [];
    for (const [mint, units] of unitsByMint) {
      const reg = await this.registry.findByMint(mint);
      if (!reg) continue;
      try {
        const asset = await this.market.getAsset(reg.symbol);
        const valueUsd = units * asset.tokenPrice;
        const priceImpactPct = impactPct(valueUsd, asset.liquidityUsd);
        const exitValueUsd =
          valueUsd * (1 - (priceImpactPct + EXIT_FEES_PCT) / 100);
        holdings.push({
          symbol: asset.symbol,
          name: asset.name,
          mint,
          units: round(units, 6),
          tokenPrice: asset.tokenPrice,
          valueUsd: round(valueUsd, 2),
          premiumPct: asset.premiumPct,
          change24hPct: asset.change24hPct,
          liquidityUsd: asset.liquidityUsd,
          priceImpactPct: round(priceImpactPct, 2),
          exitValueUsd: round(exitValueUsd, 2),
        });
      } catch (e) {
        this.logger.warn(
          `Portfolio: skipped ${reg.symbol}: ${(e as Error).message}`,
        );
      }
    }

    holdings.sort((a, b) => b.valueUsd - a.valueUsd);
    const totalValueUsd = holdings.reduce((s, h) => s + h.valueUsd, 0);
    const totalExitValueUsd = holdings.reduce((s, h) => s + h.exitValueUsd, 0);

    return PortfolioSchema.parse({
      owner,
      holdings,
      holdingCount: holdings.length,
      totalValueUsd: round(totalValueUsd, 2),
      totalExitValueUsd: round(totalExitValueUsd, 2),
      asOf: new Date().toISOString(),
    });
  }
}

/** Square-root price-impact model vs pool depth (mirrors effective-cost). */
function impactPct(notionalUsd: number, liquidityUsd: number): number {
  const depth = liquidityUsd > 0 ? Math.min(notionalUsd / liquidityUsd, 1) : 1;
  return Math.min(Math.sqrt(depth) * 6.5, 12);
}

function round(n: number, dp: number): number {
  const f = 10 ** dp;
  return Math.round(n * f) / f;
}
