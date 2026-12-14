import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '../config/config.service';
import { CoinGeckoService } from '../providers/coingecko.service';
import { AssetRegistryService } from '../assets/asset-registry.service';
import { SwapService } from '../swap/swap.service';

/** Minimal Solana Actions response shapes (spec: ActionGetResponse / ActionPostResponse). */
export interface ActionGetResponse {
  type: 'action';
  icon: string;
  title: string;
  description: string;
  label: string;
  links: {
    actions: Array<{
      type: 'transaction';
      label: string;
      href: string;
      parameters?: Array<{
        name: string;
        label: string;
        type: string;
        required?: boolean;
      }>;
    }>;
  };
}

export interface ActionPostResponse {
  type: 'transaction';
  transaction: string;
  message: string;
}

const PRESETS = [25, 50, 100];

/**
 * Solana Action (Blink) for the non-custodial buy. The GET returns the Blink
 * metadata (icon, title, buy buttons); the POST returns the same Jupiter
 * USDC→token transaction the web buy flow uses, for the Blink client's wallet
 * to sign. Reuses SwapService — Parity never signs or takes custody.
 */
@Injectable()
export class ActionsService {
  constructor(
    private readonly config: ConfigService,
    private readonly coingecko: CoinGeckoService,
    private readonly registry: AssetRegistryService,
    private readonly swap: SwapService,
  ) {}

  async buildGet(symbol: string): Promise<ActionGetResponse> {
    const reg = await this.registry.findBySymbol(symbol);
    if (!reg) throw new NotFoundException(`Unknown symbol: ${symbol}`);

    // Logo + price for the Blink card (best-effort; cached upstream).
    let icon = `${this.config.env.APP_URL}/parity-mark.svg`;
    let priceNote = '';
    try {
      const market = await this.coingecko.getTokenMarket(
        reg.mint,
        reg.coingeckoId,
      );
      if (market.imageUrl) icon = market.imageUrl;
      if (market.tokenPriceUsd > 0) {
        priceNote = ` Currently ~$${market.tokenPriceUsd.toFixed(2)} per token.`;
      }
    } catch {
      // keep the fallback icon and no price note
    }

    const sym = reg.symbol;
    return {
      type: 'action',
      icon,
      title: `Buy ${sym} — ${reg.name}`,
      description:
        `Buy ${reg.name} (${sym}), a tokenized ${reg.assetType ?? 'asset'} on Solana, ` +
        `with USDC. Non-custodial — your wallet signs, Parity never holds funds.` +
        priceNote,
      label: `Buy ${sym}`,
      links: {
        actions: [
          ...PRESETS.map((amt) => ({
            type: 'transaction' as const,
            label: `Buy $${amt}`,
            href: `/actions/buy/${sym}?amount=${amt}`,
          })),
          {
            type: 'transaction' as const,
            label: `Buy ${sym}`,
            href: `/actions/buy/${sym}?amount={amount}`,
            parameters: [
              {
                name: 'amount',
                label: 'USDC amount',
                type: 'number',
                required: true,
              },
            ],
          },
        ],
      },
    };
  }

  async buildPost(
    symbol: string,
    account: string,
    amountUsd: number,
  ): Promise<ActionPostResponse> {
    const build = await this.swap.buildBuy({
      symbol,
      amountUsd,
      owner: account,
    });
    return {
      type: 'transaction',
      transaction: build.swapTransaction,
      message: `Buying ~${build.outUnits} ${build.symbol} for $${amountUsd} USDC`,
    };
  }
}
