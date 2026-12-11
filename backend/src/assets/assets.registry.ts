/**
 * Supported tokenized equities (seed).
 *
 * This maps a tokenized symbol to its Solana mint and the underlying equity it
 * tracks. It is configuration that would normally come from the issuer feed
 * (e.g. xStocks) — it is NOT market data. Prices, liquidity and multipliers are
 * always fetched live from providers; nothing here is a price.
 *
 * Add assets by extending this list. Mints must be correct for the live Solana
 * and CoinGecko Onchain lookups to resolve.
 */
/** Underlying real-world-asset class, derived from the token's name. */
export type AssetType = 'stock' | 'etf' | 'commodity' | 'index' | 'other';

export type SupportedAsset = {
  symbol: string;
  name: string;
  underlyingSymbol: string;
  issuer: string;
  chain: string;
  mint: string;
  /** what the token represents: a stock, ETF, commodity, index, or other RWA */
  assetType?: AssetType;
  /**
   * CoinGecko coin id for the standard `/coins/{id}` price endpoint. When set,
   * price/24h change/volume come from there; when absent, they come from the
   * on-chain token lookup. Find ids via CoinGecko `/coins/list` or `/search`.
   */
  coingeckoId?: string;
};

export const SUPPORTED_ASSETS: SupportedAsset[] = [
  {
    symbol: 'AAPLx',
    name: 'Apple',
    underlyingSymbol: 'AAPL',
    issuer: 'xStocks',
    chain: 'Solana',
    mint: 'XsbEhLAtcf6HdfpFZ5xEMdqW8nfAvcsP5bdudRLJzJp',
  },
  {
    symbol: 'TSLAx',
    name: 'Tesla',
    underlyingSymbol: 'TSLA',
    issuer: 'xStocks',
    chain: 'Solana',
    mint: 'XsDoVfqeBukxuZHWhdvWHBhgEHjGNst4MLodqsJHzoB',
  },
  {
    symbol: 'SPYx',
    name: 'S&P 500 ETF',
    underlyingSymbol: 'SPY',
    issuer: 'xStocks',
    chain: 'Solana',
    mint: 'XsoCS1TfEyfFhfvj8EtZ528L3CaKBDBRqRapnBbDF2W',
  },
  {
    symbol: 'NVDAx',
    name: 'NVIDIA',
    underlyingSymbol: 'NVDA',
    issuer: 'xStocks',
    chain: 'Solana',
    mint: 'Xs3eBt7uRfJX8QUs4suhyU8p2M6DoUDrJyWBa8LLZsg',
  },
  {
    symbol: 'MSFTx',
    name: 'Microsoft',
    underlyingSymbol: 'MSFT',
    issuer: 'xStocks',
    chain: 'Solana',
    mint: 'XszvaiXGPwvk5itVsWN6xDbrn8cnQGHdn3qTZTbdNhR',
  },
  {
    symbol: 'GOOGLx',
    name: 'Alphabet',
    underlyingSymbol: 'GOOGL',
    issuer: 'xStocks',
    chain: 'Solana',
    mint: 'XsCPL9dNWBMvFtTmwcCA5v3xWPSMEBCszbQdiLLq6aN',
  },
];

const BY_SYMBOL = new Map(
  SUPPORTED_ASSETS.map((a) => [a.symbol.toLowerCase(), a]),
);
const BY_MINT = new Map(SUPPORTED_ASSETS.map((a) => [a.mint, a]));

export function findBySymbol(symbol: string): SupportedAsset | undefined {
  return BY_SYMBOL.get(symbol.toLowerCase());
}

export function findByMint(mint: string): SupportedAsset | undefined {
  return BY_MINT.get(mint);
}
