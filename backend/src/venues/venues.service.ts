import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { CoinGeckoService } from '../providers/coingecko.service';
import { AssetRegistryService } from '../assets/asset-registry.service';
import { resolveNetwork } from './networks';
import {
  VenueComparisonSchema,
  type Venue,
  type VenueComparison,
} from '../contract/schemas';

/**
 * Prices a tokenized stock across every chain it trades on, entirely from
 * CoinGecko: per-chain addresses come from `/coins/{id}` platforms, and each
 * chain's price + liquidity from GeckoTerminal pools. The deepest-liquidity
 * chain is the reference; other chains are reported with their gap from it, so
 * thin-liquidity mispricings (the cross-chain dislocation) are visible.
 */
@Injectable()
export class VenuesService {
  private readonly logger = new Logger(VenuesService.name);

  constructor(
    private readonly coingecko: CoinGeckoService,
    private readonly registry: AssetRegistryService,
  ) {}

  async compare(symbol: string, notionalUsd: number): Promise<VenueComparison> {
    const reg = await this.registry.findBySymbol(symbol);
    if (!reg) throw new NotFoundException(`Unknown symbol: ${symbol}`);

    // Per-chain addresses from CoinGecko, always including the verified Solana mint.
    const platforms: Record<string, string> = reg.coingeckoId
      ? await this.coingecko.getCoinPlatforms(reg.coingeckoId).catch(() => ({}))
      : {};
    if (!platforms.solana) platforms.solana = reg.mint;

    const targets = Object.entries(platforms)
      .map(([platformId, address]) => ({
        net: resolveNetwork(platformId),
        address,
      }))
      .filter(
        (
          t,
        ): t is {
          net: NonNullable<ReturnType<typeof resolveNetwork>>;
          address: string;
        } => Boolean(t.net),
      );

    const venues = (
      await Promise.all(
        targets.map(async ({ net, address }) => {
          const v = await this.coingecko
            .getTokenVenue(net.gt, address)
            .catch(() => null);
          if (!v || !(v.priceUsd > 0)) return null;
          const venue: Omit<Venue, 'deviationPct' | 'sufficientLiquidity'> = {
            network: net.gt,
            networkLabel: net.label,
            address,
            price: round2(v.priceUsd),
            liquidityUsd: Math.round(v.liquidityUsd),
            poolCount: v.poolCount,
            volume24hUsd: Math.round(v.volume24hUsd),
          };
          return venue;
        }),
      )
    ).filter((v): v is NonNullable<typeof v> => v !== null);

    if (venues.length === 0) {
      throw new NotFoundException(`No on-chain venues found for ${reg.symbol}`);
    }

    // Deepest-liquidity chain is the reference price.
    venues.sort((a, b) => b.liquidityUsd - a.liquidityUsd);
    const deepest = venues[0];

    const enriched: Venue[] = venues.map((v) => ({
      ...v,
      deviationPct:
        v.network === deepest.network || deepest.price === 0
          ? null
          : round2(((v.price - deepest.price) / deepest.price) * 100),
      sufficientLiquidity: v.liquidityUsd >= notionalUsd,
    }));

    // Spread across venues that can actually absorb the trade (dust excluded).
    const tradeablePrices = enriched
      .filter((v) => v.sufficientLiquidity)
      .map((v) => v.price);
    const spreadPct =
      tradeablePrices.length >= 2
        ? round2(
            ((Math.max(...tradeablePrices) - Math.min(...tradeablePrices)) /
              Math.min(...tradeablePrices)) *
              100,
          )
        : null;

    return VenueComparisonSchema.parse({
      symbol: reg.symbol,
      name: reg.name,
      underlyingSymbol: reg.underlyingSymbol,
      notionalUsd,
      deepestNetwork: deepest.network,
      venues: enriched,
      spreadPct,
      asOf: new Date().toISOString(),
    });
  }
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
