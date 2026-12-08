import { Injectable } from '@nestjs/common';
import { ConfigService } from '../config/config.service';
import { fetchJson } from '../common/http';
import { cached } from '../common/cache';

/** USDC on Solana (6 decimals) — the quote's input mint for a buy. */
export const USDC_MINT = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
const USDC_DECIMALS = 6;

export interface JupiterQuote {
  /** output token base units (string of integer) */
  outAmount: string;
  /** Jupiter price impact, as a fraction (e.g. 0.0012 = 0.12%) */
  priceImpactPct: number;
}

/**
 * Jupiter swap quote integration. Used to estimate the real execution cost of
 * buying a tokenized equity with USDC at a given size, across live Solana routes.
 *
 * GET /quote?inputMint=&outputMint=&amount=&slippageBps=
 * returns { outAmount, priceImpactPct, routePlan, ... }.
 */
@Injectable()
export class JupiterService {
  constructor(private readonly config: ConfigService) {}

  /** Quote buying `outputMint` with `usdcAmount` USD worth of USDC. */
  async quoteBuy(
    outputMint: string,
    usdcAmount: number,
    slippageBps = 50,
  ): Promise<JupiterQuote> {
    const amount = Math.max(1, Math.round(usdcAmount * 10 ** USDC_DECIMALS));
    const key = `jup:${outputMint}:${amount}:${slippageBps}`;
    return cached(key, 20_000, async () => {
      const params = new URLSearchParams({
        inputMint: USDC_MINT,
        outputMint,
        amount: String(amount),
        slippageBps: String(slippageBps),
      });
      const raw = await fetchJson<{
        outAmount?: string;
        priceImpactPct?: string | number;
      }>(
        `${this.config.env.JUPITER_BASE_URL}/quote?${params.toString()}`,
        { headers: { accept: 'application/json' } },
        this.config.env.HTTP_TIMEOUT_MS,
      );
      if (!raw.outAmount || Number(raw.outAmount) <= 0) {
        throw new Error(`Jupiter returned no route for ${outputMint}`);
      }
      return {
        outAmount: raw.outAmount,
        priceImpactPct: Number(raw.priceImpactPct ?? 0),
      };
    });
  }
}
