import { Injectable } from '@nestjs/common';
import { CoinGeckoService } from '../providers/coingecko.service';
import { AssetRegistryService } from '../assets/asset-registry.service';
import { TokenIntelSchema, type TokenIntel } from '../contract/schemas';

const NETWORK = 'solana';

/**
 * Token intelligence / safety for a tokenized stock, entirely from CoinGecko
 * on-chain data: GeckoTerminal trust score, holder count + concentration,
 * honeypot and authority flags, and 24h trade activity from the deepest pool.
 */
@Injectable()
export class TokenService {
  constructor(
    private readonly coingecko: CoinGeckoService,
    private readonly registry: AssetRegistryService,
  ) {}

  async getIntel(mint: string): Promise<TokenIntel> {
    const [reg, info, activity] = await Promise.all([
      this.registry.findByMint(mint),
      this.coingecko.getOnchainTokenInfo(NETWORK, mint).catch(() => null),
      this.coingecko.getTokenActivity(NETWORK, mint).catch(() => null),
    ]);

    return TokenIntelSchema.parse({
      mint,
      symbol: reg?.symbol ?? info?.symbol ?? '',
      name: reg?.name ?? info?.name ?? '',
      gtScore: info?.gtScore ?? null,
      gtVerified: info?.gtVerified ?? false,
      holdersCount: info?.holdersCount ?? null,
      top10Pct: info?.top10Pct ?? null,
      isHoneypot: info?.isHoneypot ?? null,
      mintAuthority: info?.mintAuthority ?? null,
      freezeAuthority: info?.freezeAuthority ?? null,
      activity24h: activity,
      asOf: new Date().toISOString(),
    });
  }
}
