import { Injectable } from '@nestjs/common';
import { ConfigService } from '../config/config.service';
import { fetchJson } from '../common/http';
import type { ReconEvent } from '../contract/schemas';

export interface IssuerInfo {
  /** Issuer-published multiplier, or null when no issuer feed is configured. */
  multiplier: string | null;
  summary: string;
  events: ReconEvent[];
}

const DEFAULT_SUMMARY =
  'A token multiplier can change how balances are displayed after issuer corporate actions such as splits or distributions. Parity compares the issuer-published value with the on-chain Token-2022 value.';

/**
 * Issuer (e.g. xStocks) feed for published multipliers and corporate actions.
 *
 * Fetches a configurable endpoint (ISSUER_API_URL, `{symbol}` substituted)
 * returning `{ multiplier: string, summary?: string, events?: ReconEvent[] }`.
 * When no issuer feed is configured, `multiplier` is null so the caller marks
 * reconciliation as "unavailable" rather than assuming a value.
 */
@Injectable()
export class IssuerService {
  constructor(private readonly config: ConfigService) {}

  async getIssuerInfo(symbol: string): Promise<IssuerInfo> {
    const template = this.config.env.ISSUER_API_URL;
    if (!template) {
      return { multiplier: null, summary: DEFAULT_SUMMARY, events: [] };
    }

    const url = template.replace('{symbol}', encodeURIComponent(symbol));
    const raw = await fetchJson<{
      multiplier?: unknown;
      summary?: unknown;
      events?: unknown;
    }>(
      url,
      { headers: { accept: 'application/json' } },
      this.config.env.HTTP_TIMEOUT_MS,
    );

    const multiplier =
      typeof raw.multiplier === 'number' || typeof raw.multiplier === 'string'
        ? String(raw.multiplier)
        : null;
    const events = Array.isArray(raw.events)
      ? (raw.events as ReconEvent[])
      : [];

    return {
      multiplier,
      summary: typeof raw.summary === 'string' ? raw.summary : DEFAULT_SUMMARY,
      events,
    };
  }
}
