/** Shared methodology content used by the landing section and the /methodology page. */

export const METHODOLOGY_ENTRIES: { q: string; a: string }[] = [
  {
    q: "Where do token prices come from?",
    a: "On-chain market prices are read from Solana pools via the CoinGecko Onchain API, keyed to each token's mint address.",
  },
  {
    q: "Where do reference prices come from?",
    a: "An underlying equity reference-price provider supplies the stock price the token tracks. Each reference carries a timestamp; when the equity market is closed it may be indicative.",
  },
  {
    q: "How is premium calculated?",
    a: "Premium is (token price − normalized reference price) ÷ reference price, expressed as a percentage, after any token multiplier is applied so both sides are comparable.",
  },
  {
    q: "How are multipliers applied?",
    a: "The Token-2022 scaled UI amount and the issuer-published multiplier are used to normalize token balances and prices before comparison. The two are reconciled and the result is recorded.",
  },
  {
    q: "How are estimated transaction costs calculated?",
    a: "The headline premium is combined with an estimated price impact (which scales with trade size relative to pool liquidity) and applicable fees to produce an average execution price and an effective premium. This is an estimate, not a guaranteed execution quote.",
  },
  {
    q: "What do liquidity metrics represent?",
    a: "Liquidity figures describe the value held in a pool. Pool liquidity is not the same as automatically executable market depth, and large trades can behave differently.",
  },
  {
    q: "When is data treated as stale?",
    a: "Every value carries a freshness timestamp. When a price is old, or the equity market is closed, Parity surfaces that rather than implying the number is live.",
  },
  {
    q: "What happens when information is unavailable?",
    a: "Parity shows the value as unavailable and explains why. Missing information is never replaced with an invented or placeholder number.",
  },
];

export const METHODOLOGY_LIMITS = [
  "Pool liquidity is not automatically executable market depth.",
  "Market-closed reference prices may be indicative.",
  "Estimates are not guaranteed transaction quotes.",
  "Historical premium ranges are descriptive, not predictive.",
  "On-chain metadata does not independently establish legal ownership or backing.",
];
