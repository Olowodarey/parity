import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '../config/config.service';
import {
  CoinGeckoService,
  type CatalogToken,
} from '../providers/coingecko.service';
import {
  SUPPORTED_ASSETS,
  type AssetType,
  type SupportedAsset,
} from './assets.registry';

const CATALOG_TTL_MS = 6 * 60 * 60 * 1000;
const FALLBACK_TTL_MS = 2 * 60 * 1000; // retry discovery soon after a blip

/**
 * The supported-asset universe, discovered dynamically rather than hand-listed.
 *
 * It pulls the full tokenized-stock catalog from CoinGecko and merges it over
 * the hand-verified seed (SUPPORTED_ASSETS), which stays authoritative for the
 * assets it covers and is the guaranteed fallback: if discovery is unconfigured
 * or fails, the market is never emptier than the known-good set. Cached because
 * the catalog changes rarely.
 */
@Injectable()
export class AssetRegistryService {
  private readonly logger = new Logger(AssetRegistryService.name);

  constructor(
    private readonly config: ConfigService,
    private readonly coingecko: CoinGeckoService,
  ) {}

  // Outcome-based cache: a successful full discovery is held for CATALOG_TTL_MS;
  // a fallback (discovery blipped) is held only briefly so it self-heals. Once
  // the full universe has been seen it is never regressed back to the seed.
  private cache: { value: SupportedAsset[]; expires: number } | null = null;
  private inflight: Promise<SupportedAsset[]> | null = null;
  private lastFull: SupportedAsset[] | null = null;

  async list(): Promise<SupportedAsset[]> {
    const now = Date.now();
    if (this.cache && this.cache.expires > now) return this.cache.value;
    if (this.inflight) return this.inflight;
    this.inflight = this.build()
      .then(({ assets, full }) => {
        this.cache = {
          value: assets,
          expires: Date.now() + (full ? CATALOG_TTL_MS : FALLBACK_TTL_MS),
        };
        return assets;
      })
      .finally(() => {
        this.inflight = null;
      });
    return this.inflight;
  }

  async findBySymbol(symbol: string): Promise<SupportedAsset | undefined> {
    const s = symbol.toLowerCase();
    return (await this.list()).find((a) => a.symbol.toLowerCase() === s);
  }

  async findByMint(mint: string): Promise<SupportedAsset | undefined> {
    return (await this.list()).find((a) => a.mint === mint);
  }

  private async build(): Promise<{ assets: SupportedAsset[]; full: boolean }> {
    let discovered: CatalogToken[] = [];
    if (this.config.env.COINGECKO_API_KEY) {
      try {
        discovered = await this.coingecko.discoverSolanaTokens(
          this.config.env.COINGECKO_RWA_MATCH,
        );
      } catch (e) {
        this.logger.warn(`Asset discovery failed: ${(e as Error).message}`);
      }
    } else {
      this.logger.warn(
        'COINGECKO_API_KEY not set — asset universe falls back to the seed list.',
      );
    }

    // Discovery blipped but we already know the full universe — keep serving it
    // (retry soon) rather than regressing to the 6-asset seed.
    if (discovered.length === 0 && this.lastFull) {
      this.logger.warn(
        `Discovery unavailable; serving last known universe (${this.lastFull.length} assets), will retry.`,
      );
      return { assets: this.lastFull, full: false };
    }

    const merged = mergeWithSeed(discovered);
    if (discovered.length > 0) this.lastFull = merged;
    this.logger.log(
      `Asset universe: ${merged.length} assets (${discovered.length} discovered, ${SUPPORTED_ASSETS.length} seed)`,
    );
    return { assets: merged, full: discovered.length > 0 };
  }
}

/** Merge discovered tokens with the seed; the seed wins for assets it defines
 * (verified name/underlying/mint), taking only coingeckoId from discovery. */
function mergeWithSeed(discovered: CatalogToken[]): SupportedAsset[] {
  const bySymbol = new Map<string, SupportedAsset>();
  for (const t of discovered) {
    const asset = toSupportedAsset(t);
    if (asset) bySymbol.set(asset.symbol.toUpperCase(), asset);
  }
  for (const seed of SUPPORTED_ASSETS) {
    const key = seed.symbol.toUpperCase();
    const found = bySymbol.get(key);
    bySymbol.set(key, {
      ...seed,
      assetType: seed.assetType ?? found?.assetType ?? 'stock',
      coingeckoId: seed.coingeckoId ?? found?.coingeckoId,
    });
  }
  return [...bySymbol.values()].sort((a, b) =>
    a.symbol.localeCompare(b.symbol),
  );
}

/**
 * Map a discovered token to a SupportedAsset, deriving the display name and
 * underlying ticker from the xStocks convention (name "Apple xStock", symbol
 * "aaplx"). Heuristic — the seed overrides these for the assets it covers.
 */
function toSupportedAsset(t: CatalogToken): SupportedAsset | null {
  if (!t.mint || !t.symbol) return null;
  const symbol = normalizeSymbol(t.symbol);
  const name = t.name.replace(/\s*xstocks?$/i, '').trim() || t.name;
  return {
    symbol,
    name,
    underlyingSymbol: symbol.replace(/x$/i, '').toUpperCase(),
    issuer: 'xStocks',
    chain: 'Solana',
    mint: t.mint,
    assetType: classifyAssetType(name),
    coingeckoId: t.coingeckoId || undefined,
  };
}

/** "aaplx" -> "AAPLx": the underlying ticker uppercased, the xStock suffix lower. */
function normalizeSymbol(raw: string): string {
  const up = raw.toUpperCase();
  return up.endsWith('X') ? `${up.slice(0, -1)}x` : up;
}

const COMMODITY_RE =
  /\bgold\b|\bsilver\b|palladium|platinum|physical|uranium|\boil\b/i;
const ETF_RE =
  /\betf\b|ishares|spdr|vanguard|invesco|\bark\b|proshares|select sector|short |leveraged|\d+x |bond|treasury|\btlt\b|direxion/i;
const INDEX_RE = /s&p|nasdaq|\bdow\b|russell|index|\b500\b/i;

/** Classify a tokenized asset's underlying class from its (xStock-stripped) name. */
export function classifyAssetType(name: string): AssetType {
  if (COMMODITY_RE.test(name)) return 'commodity';
  if (ETF_RE.test(name)) return 'etf';
  if (INDEX_RE.test(name)) return 'index';
  return 'stock';
}
