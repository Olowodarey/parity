import { Injectable, Logger } from '@nestjs/common';
import { z } from 'zod';
import { loadEnvFile } from './load-env';

/**
 * Environment contract. Provider keys are optional so the app always boots;
 * a provider that needs a missing key fails its own request with a clear error
 * rather than returning fabricated data.
 */
const EnvSchema = z.object({
  PORT: z.coerce.number().default(3000),
  CORS_ORIGIN: z
    .string()
    .default('http://localhost:3000,http://localhost:3001'),

  // CoinGecko (RWA + Onchain). Pro base + key header by default.
  COINGECKO_API_BASE: z
    .string()
    .default('https://pro-api.coingecko.com/api/v3'),
  COINGECKO_API_KEY: z.string().optional(),
  COINGECKO_API_KEY_HEADER: z.string().default('x-cg-pro-api-key'),
  // Comma-separated case-insensitive terms used to discover the tokenized-RWA
  // universe from CoinGecko's coin list (matched against id + name). Defaults to
  // the known tokenized-stock/RWA issuers on Solana. Tunable so the catalog
  // filter can be corrected against live data without a code change.
  COINGECKO_RWA_MATCH: z
    .string()
    .default('xstock,bstock,prestock,openstock,rstock'),
  // The full coin list is multi-MB and can take ~30s; give discovery its own
  // generous timeout independent of the per-request HTTP timeout.
  COINGECKO_CATALOG_TIMEOUT_MS: z.coerce.number().default(60_000),

  // Market build: how many of the discovered assets to build live per request,
  // and how many to build concurrently. The discovered universe can be hundreds
  // of assets; building them all serially per request is infeasible, so we build
  // a bounded page with limited concurrency (kind to provider rate limits).
  MARKET_ASSET_LIMIT: z.coerce.number().positive().default(100),
  MARKET_BUILD_CONCURRENCY: z.coerce.number().positive().max(32).default(6),
  // Background snapshot job: how many assets to (re)build per tick as it rolls
  // through the whole universe, keeping the market_asset cache warm without
  // bursting the providers. Full coverage takes ceil(universe / batch) ticks.
  MARKET_SNAPSHOT_BATCH: z.coerce.number().positive().default(25),

  // Solana JSON-RPC. Public endpoint by default (rate-limited).
  SOLANA_RPC_URL: z.string().default('https://api.mainnet-beta.solana.com'),

  // Jupiter swap quote API (free lite tier, no key).
  JUPITER_BASE_URL: z.string().default('https://lite-api.jup.ag/swap/v1'),

  // Public frontend URL — used as the fallback icon for Solana Blinks/Actions.
  APP_URL: z.string().default('https://parityhome.vercel.app'),

  // Optional underlying equity reference price (best-effort; see ReferenceService).
  // A URL template returning { price, asOf?, marketStatus? }; may contain
  // {symbol}, e.g. https://example.com/ref/{symbol}. Parity is CoinGecko-native,
  // so this is optional enrichment — unset means assets list without a premium.
  REFERENCE_PRICE_URL: z.string().optional(),

  // Issuer (e.g. xStocks) multiplier + corporate actions feed.
  // Template may contain {symbol}.
  ISSUER_API_URL: z.string().optional(),

  HTTP_TIMEOUT_MS: z.coerce.number().default(8000),

  // Postgres persistence (optional). When unset, snapshot/history features are
  // disabled and the app still runs.
  DATABASE_URL: z.string().optional(),
  POLL_INTERVAL_SECONDS: z.coerce.number().default(60),
});

export type Env = z.infer<typeof EnvSchema>;

@Injectable()
export class ConfigService {
  private readonly logger = new Logger(ConfigService.name);
  readonly env: Env;
  readonly corsOrigins: string[];

  constructor() {
    loadEnvFile();
    const parsed = EnvSchema.safeParse(process.env);
    if (!parsed.success) {
      this.logger.error('Invalid environment configuration');
      const detail = parsed.error.issues
        .map((i) => `${i.path.join('.') || '(root)'}: ${i.message}`)
        .join('\n');
      throw new Error(`Invalid environment:\n${detail}`);
    }
    this.env = parsed.data;
    this.corsOrigins = this.env.CORS_ORIGIN.split(',')
      .map((o) => o.trim())
      .filter(Boolean);

    if (!this.env.COINGECKO_API_KEY) {
      this.logger.warn(
        'COINGECKO_API_KEY is not set — market/premium/cost endpoints will return a configuration error until it is provided.',
      );
    }
  }

  requireCoingeckoKey(): string {
    if (!this.env.COINGECKO_API_KEY) {
      throw new Error('COINGECKO_API_KEY is not configured');
    }
    return this.env.COINGECKO_API_KEY;
  }

  get persistenceEnabled(): boolean {
    return Boolean(this.env.DATABASE_URL);
  }
}
