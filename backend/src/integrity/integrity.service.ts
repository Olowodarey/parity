import { Injectable, NotFoundException } from '@nestjs/common';
import { SolanaService } from '../providers/solana.service';
import { IssuerService } from '../providers/issuer.service';
import { SnapshotService } from '../persistence/snapshot.service';
import { AssetRegistryService } from '../assets/asset-registry.service';
import {
  CorporateActionSchema,
  SolanaAssetSchema,
  type CorporateAction,
  type ReconEvent,
  type ReconciliationStatus,
  type SolanaAsset,
} from '../contract/schemas';

@Injectable()
export class IntegrityService {
  constructor(
    private readonly solana: SolanaService,
    private readonly issuer: IssuerService,
    private readonly snapshots: SnapshotService,
    private readonly registry: AssetRegistryService,
  ) {}

  async getCorporateAction(symbol: string): Promise<CorporateAction> {
    const reg = await this.registry.findBySymbol(symbol);
    if (!reg) throw new NotFoundException(`Unknown symbol: ${symbol}`);

    const [issuerInfo, onchainMultiplier] = await Promise.all([
      this.issuer.getIssuerInfo(symbol),
      this.solana.getScaledUiMultiplier(reg.mint),
    ]);

    let status: ReconciliationStatus;
    let issuerDisplay: string;
    if (issuerInfo.multiplier == null) {
      status = 'unavailable';
      issuerDisplay = 'unavailable';
    } else {
      issuerDisplay = normalizeMultiplier(issuerInfo.multiplier);
      status = approxEqual(issuerInfo.multiplier, onchainMultiplier)
        ? 'consistent'
        : 'attention';
    }

    const events = issuerInfo.events.length
      ? issuerInfo.events
      : defaultTimeline(status);

    // Record this observation (deduped) and read the resulting change-log.
    await this.snapshots.recordMultiplier(
      reg.symbol,
      reg.mint,
      onchainMultiplier,
      issuerInfo.multiplier,
      status,
    );
    const changeLog = await this.snapshots.getMultiplierHistory(reg.symbol);

    return CorporateActionSchema.parse({
      symbol: reg.symbol,
      summary: issuerInfo.summary,
      issuerMultiplier: issuerDisplay,
      onchainMultiplier,
      status,
      events,
      changeLog,
    });
  }

  async getSolanaAsset(mint: string): Promise<SolanaAsset> {
    return SolanaAssetSchema.parse(await this.solana.getTokenInfo(mint));
  }
}

function normalizeMultiplier(m: string): string {
  const n = parseFloat(m);
  return Number.isFinite(n) ? n.toFixed(6) : m;
}

function approxEqual(a: string, b: string): boolean {
  const x = parseFloat(a);
  const y = parseFloat(b);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
  return Math.abs(x - y) < 1e-6;
}

function defaultTimeline(status: ReconciliationStatus): ReconEvent[] {
  const at = new Date().toISOString();
  const done = status !== 'unavailable';
  return [
    { label: 'Issuer update detected', at, state: done ? 'done' : 'pending' },
    { label: 'On-chain metadata retrieved', at, state: 'done' },
    { label: 'Values compared', at, state: done ? 'done' : 'pending' },
    { label: 'Result recorded', at, state: done ? 'active' : 'pending' },
  ];
}
