import { Injectable } from '@nestjs/common';
import { ConfigService } from '../config/config.service';
import { fetchJson } from '../common/http';
import { cached } from '../common/cache';
import type { MarketStatus } from '../contract/schemas';

export interface ReferenceQuote {
  price: number;
  asOf: string;
  marketStatus: MarketStatus;
}

/**
 * Optional underlying equity reference price.
 *
 * Source is a generic REFERENCE_PRICE_URL template (with `{symbol}`) returning
 * `{ price, asOf?, marketStatus? }`. When it isn't configured the request fails
 * clearly and the caller lists the asset without a premium — reference prices
 * are never invented. Market status falls back to a US-market-hours calculation
 * when the provider doesn't supply one. (Parity is CoinGecko-native; this is an
 * optional enrichment, not a core dependency.)
 */
@Injectable()
export class ReferenceService {
  constructor(private readonly config: ConfigService) {}

  // Circuit breaker: once the provider fails, short-circuit for a cooldown so a
  // page build of many assets doesn't each wait out the network timeout.
  private breakerOpenUntil = 0;
  private static readonly BREAKER_MS = 30_000;

  async getReference(underlyingSymbol: string): Promise<ReferenceQuote> {
    if (Date.now() < this.breakerOpenUntil) {
      throw new Error('Reference provider unavailable (circuit open)');
    }
    return cached(`ref:${underlyingSymbol}`, 30_000, async () => {
      try {
        const quote = await this.loadReference(underlyingSymbol);
        this.breakerOpenUntil = 0; // healthy again
        return quote;
      } catch (err) {
        this.breakerOpenUntil = Date.now() + ReferenceService.BREAKER_MS;
        throw err;
      }
    });
  }

  /** Short timeout, no retry: reference is best-effort, so fail fast and let the
   * caller build the asset without a premium rather than stalling the page. */
  private get refTimeoutMs(): number {
    return Math.min(this.config.env.HTTP_TIMEOUT_MS, 5000);
  }

  private async loadReference(
    underlyingSymbol: string,
  ): Promise<ReferenceQuote> {
    if (this.config.env.REFERENCE_PRICE_URL) {
      return this.fromTemplate(
        underlyingSymbol,
        this.config.env.REFERENCE_PRICE_URL,
      );
    }
    throw new Error(
      'Reference price provider not configured (set REFERENCE_PRICE_URL).',
    );
  }

  private async fromTemplate(
    symbol: string,
    template: string,
  ): Promise<ReferenceQuote> {
    const url = template.replace('{symbol}', encodeURIComponent(symbol));
    const raw = await fetchJson<{
      price?: unknown;
      asOf?: unknown;
      marketStatus?: unknown;
    }>(url, { headers: { accept: 'application/json' } }, this.refTimeoutMs, 0);

    const price = Number(raw.price);
    if (!Number.isFinite(price) || price <= 0) {
      throw new Error(
        `Reference provider returned no usable price for ${symbol}`,
      );
    }

    return {
      price,
      asOf: typeof raw.asOf === 'string' ? raw.asOf : new Date().toISOString(),
      marketStatus: normalizeStatus(raw.marketStatus) ?? usMarketStatus(),
    };
  }
}

function normalizeStatus(value: unknown): MarketStatus | undefined {
  const allowed: MarketStatus[] = [
    'open',
    'closed',
    'pre_market',
    'after_hours',
  ];
  return allowed.includes(value as MarketStatus)
    ? (value as MarketStatus)
    : undefined;
}

/** US equity session status from the current time in America/New_York. Holidays not modelled. */
export function usMarketStatus(now = new Date()): MarketStatus {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  const weekday = get('weekday');
  if (weekday === 'Sat' || weekday === 'Sun') return 'closed';

  const minutes = Number(get('hour')) * 60 + Number(get('minute'));
  const open = 9 * 60 + 30;
  const close = 16 * 60;
  if (minutes >= open && minutes < close) return 'open';
  if (minutes >= 4 * 60 && minutes < open) return 'pre_market';
  if (minutes >= close && minutes < 20 * 60) return 'after_hours';
  return 'closed';
}
