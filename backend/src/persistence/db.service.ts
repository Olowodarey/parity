import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { Pool, type QueryResultRow } from 'pg';
import { ConfigService } from '../config/config.service';

/**
 * Thin Postgres access via node-postgres. Optional: when DATABASE_URL is unset
 * the service stays disabled and callers degrade gracefully (no snapshots /
 * history), so the app still boots. Creates its schema on init.
 */
@Injectable()
export class DbService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(DbService.name);
  private pool: Pool | null = null;

  constructor(private readonly config: ConfigService) {}

  get enabled(): boolean {
    return this.pool !== null;
  }

  async onModuleInit(): Promise<void> {
    if (!this.config.persistenceEnabled) {
      this.logger.warn(
        'DATABASE_URL not set — persistence disabled (no snapshots / history).',
      );
      return;
    }
    const pool = new Pool({ connectionString: this.config.env.DATABASE_URL });
    try {
      await this.migrate(pool);
      this.pool = pool;
      this.logger.log('Postgres connected; schema ready.');
    } catch (e) {
      this.logger.error(
        `Postgres init failed, persistence disabled: ${(e as Error).message}`,
      );
      await pool.end().catch(() => undefined);
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.pool?.end().catch(() => undefined);
  }

  async query<T extends QueryResultRow = QueryResultRow>(
    text: string,
    params: unknown[] = [],
  ): Promise<T[]> {
    if (!this.pool) throw new Error('Database not available');
    const result = await this.pool.query<T>(text, params);
    return result.rows;
  }

  private async migrate(pool: Pool): Promise<void> {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS premium_snapshot (
        id BIGSERIAL PRIMARY KEY,
        symbol TEXT NOT NULL,
        token_price DOUBLE PRECISION NOT NULL,
        reference_price DOUBLE PRECISION NOT NULL,
        premium_pct DOUBLE PRECISION NOT NULL,
        liquidity_usd DOUBLE PRECISION NOT NULL,
        market_status TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
    `);
    await pool.query(
      `CREATE INDEX IF NOT EXISTS idx_premium_symbol_time ON premium_snapshot (symbol, created_at);`,
    );
    await pool.query(`
      CREATE TABLE IF NOT EXISTS multiplier_observation (
        id BIGSERIAL PRIMARY KEY,
        symbol TEXT NOT NULL,
        mint TEXT NOT NULL,
        onchain_multiplier TEXT NOT NULL,
        issuer_multiplier TEXT,
        status TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
    `);
    await pool.query(
      `CREATE INDEX IF NOT EXISTS idx_mult_symbol_time ON multiplier_observation (symbol, created_at);`,
    );
    await pool.query(`
      CREATE TABLE IF NOT EXISTS price_alert (
        id BIGSERIAL PRIMARY KEY,
        token TEXT NOT NULL UNIQUE,
        email TEXT NOT NULL,
        symbol TEXT NOT NULL,
        notional_usd DOUBLE PRECISION NOT NULL,
        threshold_pct DOUBLE PRECISION NOT NULL,
        direction TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'active',
        last_effective_pct DOUBLE PRECISION,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        triggered_at TIMESTAMPTZ
      );
    `);
    await pool.query(
      `CREATE INDEX IF NOT EXISTS idx_alert_active ON price_alert (symbol) WHERE status = 'active';`,
    );
    await pool.query(
      `CREATE INDEX IF NOT EXISTS idx_alert_email ON price_alert (email);`,
    );
    // Latest fully-built market row per asset, refreshed by the background
    // snapshot job so /market/assets can serve the whole universe from the DB
    // instead of building every asset live per request.
    await pool.query(`
      CREATE TABLE IF NOT EXISTS market_asset (
        symbol TEXT PRIMARY KEY,
        liquidity_usd DOUBLE PRECISION NOT NULL DEFAULT 0,
        data JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
    `);
    await pool.query(
      `CREATE INDEX IF NOT EXISTS idx_market_asset_liq ON market_asset (liquidity_usd DESC);`,
    );
  }
}
