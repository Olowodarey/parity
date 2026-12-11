import {
  BadGatewayException,
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { JupiterService } from '../providers/jupiter.service';
import { SolanaService } from '../providers/solana.service';
import { AssetRegistryService } from '../assets/asset-registry.service';
import {
  SwapBuildSchema,
  type CreateSwap,
  type SwapBuild,
} from '../contract/schemas';

const BASE58 = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const SLIPPAGE_BPS = 50;

/**
 * Builds a non-custodial buy (USDC -> xStock) via Jupiter. Returns an unsigned
 * transaction for the connected wallet to sign and send — Parity never signs,
 * never holds funds, never takes custody.
 */
@Injectable()
export class SwapService {
  constructor(
    private readonly jupiter: JupiterService,
    private readonly solana: SolanaService,
    private readonly registry: AssetRegistryService,
  ) {}

  async buildBuy(input: CreateSwap): Promise<SwapBuild> {
    if (!BASE58.test(input.owner)) {
      throw new BadRequestException('Not a valid Solana wallet address');
    }
    const reg = await this.registry.findBySymbol(input.symbol);
    if (!reg) throw new NotFoundException(`Unknown symbol: ${input.symbol}`);

    const sol = await this.solana.getTokenInfo(reg.mint).catch(() => null);
    const decimals = sol?.decimals ?? 0;

    let built: Awaited<ReturnType<JupiterService['buildSwap']>>;
    try {
      built = await this.jupiter.buildSwap(
        reg.mint,
        input.amountUsd,
        input.owner,
        SLIPPAGE_BPS,
      );
    } catch (e) {
      throw new BadGatewayException(
        `Could not build the buy for ${reg.symbol}: ${(e as Error).message}`,
      );
    }

    const outUnits =
      decimals > 0 ? Number(built.outAmount) / 10 ** decimals : 0;
    const pricePerToken = outUnits > 0 ? input.amountUsd / outUnits : 0;

    return SwapBuildSchema.parse({
      symbol: reg.symbol,
      mint: reg.mint,
      inUsd: input.amountUsd,
      outAmount: built.outAmount,
      outUnits: round(outUnits, 6),
      pricePerToken: round(pricePerToken, 2),
      priceImpactPct: round(built.priceImpactPct * 100, 2),
      slippageBps: SLIPPAGE_BPS,
      swapTransaction: built.swapTransaction,
    });
  }
}

function round(n: number, dp: number): number {
  const f = 10 ** dp;
  return Math.round(n * f) / f;
}
