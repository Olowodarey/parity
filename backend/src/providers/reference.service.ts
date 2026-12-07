import { Injectable } from '@nestjs/common';
import { ConfigService } from '../config/config.service';
import { fetchJson } from '../common/http';
import type { MarketStatus } from '../contract/schemas';

export interface ReferenceQuote {
  price: number;
  asOf: string;
  marketStatus: MarketStatus;
}

/**
 * Underlying equity reference price.
 *
 * This is the one mapping that is NOT yet pinned to a verified provider shape.
 * It fetches a configurable endpoint (REFERENCE_PRICE_URL, with `{symbol}`
 * substituted) that must return `{ price: number, asOf?: string,
 * marketStatus?: string }`. Point this at the CoinGecko RWA reference feed (or
 * any equity quote provider) and adjust the mapping below if its shape differs.
 *
 * Market status falls back to a US-market-hours calculation when the provider
 * does not supply one. If no provider is configured the request fails clearly —
 * reference prices are never invented.
 */
@Injectable()
export class ReferenceService {
  constructor(private readonly config: ConfigService) {}

  async getReference(underlyingSymbol: string): Promise<ReferenceQuote> {
    const template = this.config.env.REFERENCE_PRICE_URL;
    if (!template) {
      throw new Error(
        'Reference price provider not configured. Set REFERENCE_PRICE_URL (template with {symbol}) to the CoinGecko RWA feed or an equity quote provider.',
      );
    }

    const url = template.replace(
      '{symbol}',
      encodeURIComponent(underlyingSymbol),
    );
    const raw = await fetchJson<{
      price?: unknown;
      asOf?: unknown;
      marketStatus?: unknown;
    }>(
      url,
      { headers: { accept: 'application/json' } },
      this.config.env.HTTP_TIMEOUT_MS,
    );

    const price = Number(raw.price);
    if (!Number.isFinite(price) || price <= 0) {
      throw new Error(
        `Reference provider returned no usable price for ${underlyingSymbol}`,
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
