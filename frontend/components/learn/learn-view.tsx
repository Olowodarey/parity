import { Container } from "@/components/shared/section";

type Topic = {
  id: string;
  short: string;
  title: string;
  body: string[];
  inParity: string;
};

const TOPICS: Topic[] = [
  {
    id: "tokenized-equities",
    short: "Tokenized equities",
    title: "What are tokenized equities?",
    body: [
      "A tokenized equity is a token on a blockchain that tracks the price of a real-world asset — a company share like Apple, an ETF, or a commodity like gold. You hold and move it on-chain (here, on Solana) like any other token, but its value follows the underlying asset.",
      "On Parity these come from issuers such as xStocks. They let you get price exposure to stocks around the clock, settle in seconds, and trade from a self-custodied wallet — without a traditional brokerage.",
    ],
    inParity: "The markets page lists 800+ of them, discovered live from CoinGecko and grouped into stocks, ETFs, commodities and indices.",
  },
  {
    id: "premium",
    short: "Premium & discount",
    title: "What is a premium or discount?",
    body: [
      "The token is meant to be worth the same as the asset it tracks. When it trades above the real share price it's at a premium; below it, a discount. The gap between the two is the premium or discount.",
      "In practice CoinGecko prices the on-chain token, not the share on the exchange, and the two markets keep different hours. Rather than force a premium-vs-stock number it can't source honestly, Parity leads with cross-chain parity, which it can compute from live data at any time of day.",
    ],
    inParity: "A premium-vs-stock figure appears on an asset's detail view only when an equity reference feed is configured.",
  },
  {
    id: "cross-chain-parity",
    short: "Cross-chain parity",
    title: "What is cross-chain parity?",
    body: [
      "The same tokenized asset often trades on several chains at once — Solana, Ethereum, BNB and more — and the prices drift apart because liquidity is uneven. Cross-chain parity is how far the Solana price sits from the same token on the deepest other chain.",
      "A gap can mean you'd get it cheaper elsewhere — or that a venue is simply thin and mispriced. Parity only counts chains with enough liquidity to actually trade, so the number reflects real dislocations, not broken pools.",
    ],
    inParity: "The Parity column on the markets table, and the mispricing scanner that ranks the widest live gaps across assets.",
  },
  {
    id: "liquidity",
    short: "Liquidity & true cost",
    title: "Why does liquidity matter?",
    body: [
      "Liquidity is how much of an asset is available to trade in a pool. When it's thin, your own order moves the price — so a larger buy can cost more per token than the quoted headline price. That extra is price impact, and together with fees it's your true, effective cost.",
      "The bigger your trade is relative to the pool, the more it matters. A price that looks fine for $100 can be expensive for $50,000.",
    ],
    inParity: "The true-cost simulator shows your effective cost at any size, from live pool depth — and a live Jupiter route quote where available.",
  },
  {
    id: "multiplier",
    short: "Token multiplier",
    title: "What is a token multiplier?",
    body: [
      "Some tokenized assets use a multiplier that adjusts how a token balance maps to the underlying share — often after a corporate action like a stock split. On Solana this is the Token-2022 scaled-UI multiplier.",
      "Parity reads it on-chain and normalizes the comparison before showing any price, so a split doesn't make a token look mispriced when it isn't.",
    ],
    inParity: "Read from each token's Token-2022 metadata and applied before every price comparison.",
  },
  {
    id: "buying",
    short: "Buying safely",
    title: "How does buying work?",
    body: [
      "When you buy on Parity, it builds the transaction and your own wallet signs and sends it — Parity never holds your funds or takes custody. You'll need a Solana wallet (like Phantom) and some USDC; the swap routes through Jupiter to the deepest pool.",
      "The same buy is also a Solana Blink — a shareable link that executes the purchase anywhere a Blink renders.",
    ],
    inParity: "The Buy panel on the true-cost page and every asset page, plus the Open as a Solana Blink link.",
  },
];

export function LearnView() {
  return (
    <Container className="max-w-3xl text-center">
      <header>
        <h1 className="text-balance text-4xl font-semibold tracking-tight text-accent sm:text-5xl">
          Understand Parity
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-pretty text-lg leading-relaxed text-muted">
          Plain-English explanations of the ideas behind every number — no finance
          or crypto background needed.
        </p>
      </header>

      <nav aria-label="Contents" className="mt-8 flex flex-wrap justify-center gap-2">
        {TOPICS.map((t) => (
          <a
            key={t.id}
            href={`#${t.id}`}
            className="rounded-full border border-line px-3 py-1.5 text-sm text-muted transition-colors hover:border-line-strong hover:text-ink"
          >
            {t.short}
          </a>
        ))}
      </nav>

      <div className="mt-16 flex flex-col gap-16">
        {TOPICS.map((t) => (
          <section key={t.id} id={t.id} className="scroll-mt-28">
            <h2 className="text-2xl font-semibold tracking-tight text-accent sm:text-3xl">
              {t.title}
            </h2>
            <div className="mt-4 flex flex-col gap-4">
              {t.body.map((p, i) => (
                <p key={i} className="mx-auto max-w-2xl text-pretty leading-relaxed text-muted">
                  {p}
                </p>
              ))}
            </div>
            <p className="mx-auto mt-6 max-w-xl text-sm leading-relaxed text-faint">
              <span className="font-medium text-accent">In Parity:</span> {t.inParity}
            </p>
          </section>
        ))}
      </div>
    </Container>
  );
}
