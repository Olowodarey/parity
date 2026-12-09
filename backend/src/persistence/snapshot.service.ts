import { Injectable } from '@nestjs/common';
import { DbService } from './db.service';
import type {
  Asset,
  MultiplierObservation,
  PremiumBand,
  ReconciliationStatus,
} from '../contract/schemas';

const MIN_SNAPSHOTS_FOR_BAND = 5;

/** Reads/writes the premium-snapshot and multiplier-observation history. */
@Injectable()
export class SnapshotService {
  constructor(private readonly db: DbService) {}

  get enabled(): boolean {
    return this.db.enabled;
  }

  async recordSnapshot(a: Asset): Promise<void> {
    if (!this.db.enabled) return;
    // A premium snapshot needs a reference; skip assets whose reference was
    // unavailable (nothing meaningful to record for the fair-value band).
    if (a.premiumPct == null || a.referencePrice == null) return;
    await this.db.query(
      `INSERT INTO premium_snapshot
        (symbol, token_price, reference_price, premium_pct, liquidity_usd, market_status)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        a.symbol,
        a.tokenPrice,
        a.referencePrice,
        a.premiumPct,
        a.liquidityUsd,
        a.marketStatus,
      ],
    );
  }

  /** Records a multiplier observation only when it differs from the latest (a true change-log). */
  async recordMultiplier(
    symbol: string,
    mint: string,
    onchain: string,
    issuer: string | null,
    status: ReconciliationStatus,
  ): Promise<void> {
    if (!this.db.enabled) return;
    const last = await this.db.query<{
      onchain_multiplier: string;
      issuer_multiplier: string | null;
      status: string;
    }>(
      `SELECT onchain_multiplier, issuer_multiplier, status
       FROM multiplier_observation WHERE symbol = $1 ORDER BY created_at DESC LIMIT 1`,
      [symbol],
    );
    const prev = last[0];
    if (
      prev &&
      prev.onchain_multiplier === onchain &&
      (prev.issuer_multiplier ?? null) === issuer &&
      prev.status === status
    ) {
      return; // unchanged — don't log a duplicate
    }
    await this.db.query(
      `INSERT INTO multiplier_observation (symbol, mint, onchain_multiplier, issuer_multiplier, status)
       VALUES ($1, $2, $3, $4, $5)`,
      [symbol, mint, onchain, issuer, status],
    );
  }

  async getPremiumBand(symbol: string): Promise<PremiumBand | null> {
    if (!this.db.enabled) return null;
    const rows = await this.db.query<{
      count: number;
      p10: number | null;
      p50: number | null;
      p90: number | null;
      low: number | null;
      high: number | null;
    }>(
      `SELECT count(*)::int AS count,
        percentile_cont(0.1) WITHIN GROUP (ORDER BY premium_pct) AS p10,
        percentile_cont(0.5) WITHIN GROUP (ORDER BY premium_pct) AS p50,
        percentile_cont(0.9) WITHIN GROUP (ORDER BY premium_pct) AS p90,
        min(premium_pct) AS low, max(premium_pct) AS high
       FROM premium_snapshot
       WHERE symbol = $1 AND created_at > now() - interval '90 days'`,
      [symbol],
    );
    const r = rows[0];
    if (!r || r.count < MIN_SNAPSHOTS_FOR_BAND) return null;
    return {
      count: r.count,
      p10: round2(r.p10),
      p50: round2(r.p50),
      p90: round2(r.p90),
      low: round2(r.low),
      high: round2(r.high),
    };
  }

  async getMultiplierHistory(
    symbol: string,
    limit = 10,
  ): Promise<MultiplierObservation[]> {
    if (!this.db.enabled) return [];
    const rows = await this.db.query<{
      created_at: Date;
      onchain_multiplier: string;
      issuer_multiplier: string | null;
      status: string;
    }>(
      `SELECT created_at, onchain_multiplier, issuer_multiplier, status
       FROM multiplier_observation WHERE symbol = $1 ORDER BY created_at DESC LIMIT $2`,
      [symbol, limit],
    );
    return rows.map((r) => ({
      at: r.created_at.toISOString(),
      onchainMultiplier: r.onchain_multiplier,
      issuerMultiplier: r.issuer_multiplier,
      status: r.status as ReconciliationStatus,
    }));
  }
}

function round2(n: number | null): number {
  return Math.round(Number(n ?? 0) * 100) / 100;
}
