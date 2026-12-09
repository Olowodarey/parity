import { Injectable } from '@nestjs/common';
import { MarketService } from '../market/market.service';
import {
  ExplanationSchema,
  type Asset,
  type Explanation,
  type Signal,
} from '../contract/schemas';

const STATUS_WORD: Record<string, string> = {
  closed: 'closed',
  pre_market: 'in pre-market',
  after_hours: 'in after-hours',
};

const LOW_LIQUIDITY_USD = 300_000;
const STALE_REFERENCE_MIN = 15;
const NOTABLE_PREMIUM_PCT = 2;

/**
 * Turns an asset's current, observable conditions into short plain-language
 * signals. It only fires a signal when the evidence is present, and lists the
 * checks it cannot yet make rather than guessing.
 */
@Injectable()
export class ExplanationService {
  constructor(private readonly market: MarketService) {}

  async explain(symbol: string): Promise<Explanation> {
    const asset = await this.market.getAsset(symbol);
    const signals = buildSignals(asset);
    return ExplanationSchema.parse({
      symbol: asset.symbol,
      signals,
      limitations: [
        'Recent-trade and multi-pool divergence signals are not yet available.',
        'Unusual-versus-typical context needs stored premium history (coming with persistence).',
      ],
      asOf: new Date().toISOString(),
    });
  }
}

function buildSignals(asset: Asset): Signal[] {
  const signals: Signal[] = [];

  if (asset.marketStatus !== 'open') {
    signals.push({
      code: 'market_closed',
      tone: 'info',
      title: `Underlying market ${STATUS_WORD[asset.marketStatus] ?? 'closed'}`,
      detail:
        'The reference equity market is not in a regular session; the token keeps trading, so the reference may be a prior-session price.',
    });
  } else if (asset.referenceAsOf) {
    const ageMin = (Date.now() - Date.parse(asset.referenceAsOf)) / 60_000;
    if (Number.isFinite(ageMin) && ageMin > STALE_REFERENCE_MIN) {
      signals.push({
        code: 'stale_reference',
        tone: 'warn',
        title: 'Reference price may be stale',
        detail: `The equity reference last updated about ${Math.round(ageMin)} minutes ago.`,
      });
    }
  }

  if (asset.liquidityUsd < LOW_LIQUIDITY_USD) {
    signals.push({
      code: 'low_liquidity',
      tone: 'warn',
      title: 'Limited liquidity',
      detail:
        'Pool liquidity is limited, so larger trades can see material price impact. Check the effective cost at your size.',
    });
  }

  if (
    asset.premiumPct != null &&
    Math.abs(asset.premiumPct) >= NOTABLE_PREMIUM_PCT
  ) {
    const isPrem = asset.premiumPct > 0;
    signals.push({
      code: 'notable_premium',
      tone: 'info',
      title: isPrem
        ? 'Trading at a notable premium'
        : 'Trading at a notable discount',
      detail: `The token is ${asset.premiumPct > 0 ? '+' : ''}${asset.premiumPct.toFixed(2)}% versus its reference right now. This is the current gap, not a historical comparison.`,
    });
  }

  if (signals.length === 0) {
    signals.push({
      code: 'none',
      tone: 'info',
      title: 'No notable conditions',
      detail:
        'No notable conditions were detected from the data currently available.',
    });
  }

  return signals;
}
