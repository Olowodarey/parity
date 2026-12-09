/**
 * Maps a CoinGecko `asset_platform_id` (from a coin's `platforms`) to the
 * GeckoTerminal on-chain network slug used by the `/onchain/networks/{net}/...`
 * endpoints, plus a human label. Only chains we can resolve are listed; an
 * unmapped platform is skipped rather than guessed (a wrong slug 404s).
 */
export interface NetworkInfo {
  gt: string;
  label: string;
}

export const NETWORKS: Record<string, NetworkInfo> = {
  solana: { gt: 'solana', label: 'Solana' },
  ethereum: { gt: 'eth', label: 'Ethereum' },
  'arbitrum-one': { gt: 'arbitrum', label: 'Arbitrum' },
  'binance-smart-chain': { gt: 'bsc', label: 'BNB Chain' },
  'optimistic-ethereum': { gt: 'optimism', label: 'Optimism' },
  base: { gt: 'base', label: 'Base' },
  'polygon-pos': { gt: 'polygon_pos', label: 'Polygon' },
  mantle: { gt: 'mantle', label: 'Mantle' },
  'the-open-network': { gt: 'ton', label: 'TON' },
  tron: { gt: 'tron', label: 'Tron' },
  avalanche: { gt: 'avax', label: 'Avalanche' },
};

export function resolveNetwork(platformId: string): NetworkInfo | undefined {
  return NETWORKS[platformId];
}
