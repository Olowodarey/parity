import { Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { DbService } from '../persistence/db.service';
import type {
  AlertDirection,
  CreateAlert,
  PriceAlert,
} from '../contract/schemas';

/** Row shape as stored in Postgres (snake_case). */
interface AlertRow {
  token: string;
  email: string;
  symbol: string;
  notional_usd: number;
  threshold_pct: number;
  direction: string;
  status: string;
  last_effective_pct: number | null;
  created_at: Date;
  triggered_at: Date | null;
}

const COLUMNS =
  'token, email, symbol, notional_usd, threshold_pct, direction, status, last_effective_pct, created_at, triggered_at';

/**
 * Stores and evaluates price alerts on an asset's effective premium.
 *
 * Persistence is optional (mirrors SnapshotService): without DATABASE_URL the
 * service is disabled, reads return empty, and writes throw a clear error so the
 * controller can answer 503 rather than pretending an alert was saved.
 */
@Injectable()
export class AlertService {
  private readonly logger = new Logger(AlertService.name);

  constructor(private readonly db: DbService) {}

  get enabled(): boolean {
    return this.db.enabled;
  }

  async create(input: CreateAlert): Promise<PriceAlert> {
    this.assertEnabled();
    const token = randomUUID();
    const rows = await this.db.query<AlertRow>(
      `INSERT INTO price_alert (token, email, symbol, notional_usd, threshold_pct, direction)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING ${COLUMNS}`,
      [
        token,
        input.email.toLowerCase(),
        input.symbol,
        input.notionalUsd,
        input.thresholdPct,
        input.direction,
      ],
    );
    return toAlert(rows[0]);
  }

  async getByToken(token: string): Promise<PriceAlert | null> {
    if (!this.db.enabled) return null;
    const rows = await this.db.query<AlertRow>(
      `SELECT ${COLUMNS} FROM price_alert WHERE token = $1`,
      [token],
    );
    return rows[0] ? toAlert(rows[0]) : null;
  }

  async listByEmail(email: string): Promise<PriceAlert[]> {
    if (!this.db.enabled) return [];
    const rows = await this.db.query<AlertRow>(
      `SELECT ${COLUMNS} FROM price_alert WHERE email = $1 ORDER BY created_at DESC`,
      [email.toLowerCase()],
    );
    return rows.map(toAlert);
  }

  /** Cancel an active/triggered alert. Returns false if the token is unknown or already canceled. */
  async cancel(token: string): Promise<boolean> {
    if (!this.db.enabled) return false;
    const rows = await this.db.query<{ token: string }>(
      `UPDATE price_alert SET status = 'canceled'
       WHERE token = $1 AND status <> 'canceled' RETURNING token`,
      [token],
    );
    return rows.length > 0;
  }

  /** All alerts still waiting to fire — the evaluator's work list. */
  async findActive(): Promise<PriceAlert[]> {
    if (!this.db.enabled) return [];
    const rows = await this.db.query<AlertRow>(
      `SELECT ${COLUMNS} FROM price_alert WHERE status = 'active' ORDER BY symbol`,
      [],
    );
    return rows.map(toAlert);
  }

  /** Flip an active alert to triggered, recording the value that fired it. */
  async markTriggered(token: string, effectivePct: number): Promise<void> {
    this.assertEnabled();
    await this.db.query(
      `UPDATE price_alert
       SET status = 'triggered', triggered_at = now(), last_effective_pct = $2
       WHERE token = $1 AND status = 'active'`,
      [token, effectivePct],
    );
  }

  /** Record the latest observed effective premium without changing status. */
  async recordObserved(token: string, effectivePct: number): Promise<void> {
    this.assertEnabled();
    await this.db.query(
      `UPDATE price_alert SET last_effective_pct = $2 WHERE token = $1`,
      [token, effectivePct],
    );
  }

  private assertEnabled(): void {
    if (!this.db.enabled) {
      throw new Error(
        'Alerts require persistence (DATABASE_URL is not configured)',
      );
    }
  }
}

/** Pure trigger rule: has the effective premium crossed the threshold the chosen way? */
export function shouldTrigger(
  direction: AlertDirection,
  thresholdPct: number,
  effectivePct: number,
): boolean {
  return direction === 'below'
    ? effectivePct <= thresholdPct
    : effectivePct >= thresholdPct;
}

function toAlert(r: AlertRow): PriceAlert {
  return {
    token: r.token,
    email: r.email,
    symbol: r.symbol,
    notionalUsd: r.notional_usd,
    thresholdPct: r.threshold_pct,
    direction: r.direction as AlertDirection,
    status: r.status as PriceAlert['status'],
    lastEffectivePct: r.last_effective_pct,
    createdAt: r.created_at.toISOString(),
    triggeredAt: r.triggered_at ? r.triggered_at.toISOString() : null,
  };
}
