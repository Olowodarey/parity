import { Injectable } from '@nestjs/common';
import { ConfigService } from '../config/config.service';
import { fetchJson } from '../common/http';
import { cached } from '../common/cache';
import type { SolanaAsset, TokenProgram } from '../contract/schemas';

const TOKEN_2022_PROGRAM = 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb';
const TOKEN_PROGRAM = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA';

export interface TokenBalance {
  mint: string;
  uiAmount: number;
  decimals: number;
}

const EXTENSION_LABELS: Record<string, string> = {
  scaledUiAmountConfig: 'Scaled UI Amount',
  metadataPointer: 'Metadata Pointer',
  tokenMetadata: 'Token Metadata',
  permanentDelegate: 'Permanent Delegate',
  transferHook: 'Transfer Hook',
  transferFeeConfig: 'Transfer Fee',
  mintCloseAuthority: 'Mint Close Authority',
  confidentialTransferMint: 'Confidential Transfer',
  interestBearingConfig: 'Interest Bearing',
  defaultAccountState: 'Default Account State',
  groupPointer: 'Group Pointer',
  groupMemberPointer: 'Group Member Pointer',
  pausableConfig: 'Pausable',
};

type ParsedExtension = { extension?: string; state?: Record<string, unknown> };

/** Solana JSON-RPC integration: reads mint metadata, including Token-2022 extensions. */
@Injectable()
export class SolanaService {
  constructor(private readonly config: ConfigService) {}

  private async rpc<T>(method: string, params: unknown[]): Promise<T> {
    const body = await fetchJson<{ result?: T; error?: { message: string } }>(
      this.config.env.SOLANA_RPC_URL,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
      },
      this.config.env.HTTP_TIMEOUT_MS,
    );
    if (body.error)
      throw new Error(`Solana RPC ${method}: ${body.error.message}`);
    if (body.result === undefined)
      throw new Error(`Solana RPC ${method}: empty result`);
    return body.result;
  }

  /** Full mint metadata for a token, mapped to the SolanaAsset contract. Cached
   * for 30 min: mint metadata (program, decimals, multiplier, authorities) is
   * near-static and the public RPC rate-limits heavy repeated reads. */
  async getTokenInfo(mint: string): Promise<SolanaAsset> {
    return cached(`sol:${mint}`, 30 * 60_000, () => this.loadTokenInfo(mint));
  }

  private async loadTokenInfo(mint: string): Promise<SolanaAsset> {
    const result = await this.rpc<{
      value?: {
        owner?: string;
        data?: {
          program?: string;
          parsed?: {
            info?: {
              decimals?: number;
              extensions?: ParsedExtension[];
              mintAuthority?: string | null;
              freezeAuthority?: string | null;
            };
          };
        };
      };
    }>('getAccountInfo', [mint, { encoding: 'jsonParsed' }]);

    const value = result.value;
    if (!value) throw new Error(`Mint not found on-chain: ${mint}`);

    const owner = value.owner ?? '';
    const program: TokenProgram =
      owner === TOKEN_2022_PROGRAM || value.data?.program === 'spl-token-2022'
        ? 'Token-2022'
        : 'SPL Token';

    const info = value.data?.parsed?.info ?? {};
    const exts = info.extensions ?? [];

    return {
      mint,
      program,
      decimals: typeof info.decimals === 'number' ? info.decimals : 0,
      scaledUiMultiplier: this.readScaledMultiplier(exts),
      extensions: exts
        .map((e) => e.extension)
        .filter((e): e is string => Boolean(e) && e !== 'mint')
        .map((e) => EXTENSION_LABELS[e] ?? humanize(e)),
      mintAuthority: info.mintAuthority ?? null,
      freezeAuthority: info.freezeAuthority ?? null,
    };
  }

  /**
   * All non-zero token balances for a wallet, across both the SPL Token and
   * Token-2022 programs (xStocks are Token-2022). Read over RPC via
   * getTokenAccountsByOwner; cached briefly so a portfolio refresh is cheap.
   */
  async getTokenAccounts(owner: string): Promise<TokenBalance[]> {
    return cached(`sol:accts:${owner}`, 15_000, () =>
      this.loadTokenAccounts(owner),
    );
  }

  private async loadTokenAccounts(owner: string): Promise<TokenBalance[]> {
    const balances: TokenBalance[] = [];
    for (const programId of [TOKEN_2022_PROGRAM, TOKEN_PROGRAM]) {
      const result = await this.rpc<{
        value?: Array<{
          account?: {
            data?: {
              parsed?: {
                info?: {
                  mint?: string;
                  tokenAmount?: {
                    uiAmount?: number | null;
                    decimals?: number;
                  };
                };
              };
            };
          };
        }>;
      }>('getTokenAccountsByOwner', [
        owner,
        { programId },
        { encoding: 'jsonParsed' },
      ]);

      for (const acc of result.value ?? []) {
        const info = acc.account?.data?.parsed?.info;
        const ui = Number(info?.tokenAmount?.uiAmount ?? 0);
        if (info?.mint && ui > 0) {
          balances.push({
            mint: info.mint,
            uiAmount: ui,
            decimals: info.tokenAmount?.decimals ?? 0,
          });
        }
      }
    }
    return balances;
  }

  /** Just the Token-2022 scaled UI amount multiplier (used for reconciliation). */
  async getScaledUiMultiplier(mint: string): Promise<string> {
    return (await this.getTokenInfo(mint)).scaledUiMultiplier;
  }

  private readScaledMultiplier(exts: ParsedExtension[]): string {
    const scaled = exts.find((e) => e.extension === 'scaledUiAmountConfig');
    if (!scaled?.state) return '1.000000'; // no scaling extension => multiplier is 1
    const m = scaled.state.newMultiplier ?? scaled.state.multiplier;
    const n = parseFloat(String(m));
    return Number.isFinite(n) ? n.toFixed(6) : '1.000000';
  }
}

function humanize(key: string): string {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (c) => c.toUpperCase())
    .replace(/\s*Config$/, '')
    .trim();
}
