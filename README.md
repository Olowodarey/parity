# Parity — Tokenized Equity Intelligence

**See the price. Understand the cost. Verify the evidence.**

Parity is a market-intelligence platform for tokenized equities on Solana. It helps users understand what tokenized stocks are trading for, what a transaction could *actually* cost at their size, and whether a token's on-chain representation is consistent with the issuer's published information.

Built for the **Trading & Financial Markets** track of the CoinGecko × Superteam Long Tail Hackathon, Parity combines CoinGecko market data, Solana on-chain information, Jupiter routing quotes and issuer data to make tokenized-equity markets easier to understand.

> **The problem:** a tokenized stock may look like it trades at a discount — but that discount can vanish once liquidity, price impact and fees are considered. Meanwhile, differences in issuers, token multipliers and market conditions make it hard to know what you're really looking at.

> **Our approach:** Parity goes beyond displaying prices. It connects market data with transaction-size simulation, historical context, corporate-action monitoring and transparent evidence checks.

---

## Table of contents

- [Why Parity](#why-parity)
- [Core features](#core-features)
- [The Parity difference](#the-parity-difference)
- [How it works](#how-it-works)
- [Effective cost calculation](#effective-cost-calculation)
- [Corporate-action reconciliation](#corporate-action-reconciliation)
- [Technology stack](#technology-stack)
- [Architecture](#architecture)
- [MVP scope](#mvp-scope)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Project structure](#project-structure)
- [Data sources](#data-sources)
- [Data integrity and limitations](#data-integrity-and-limitations)
- [Roadmap](#roadmap)
- [Hackathon track](#hackathon-track)
- [Disclaimer](#disclaimer)
- [License](#license)

---

## Why Parity

Tokenized equities bring traditional assets into on-chain markets — new access, but new questions:

- Is a token trading above or below its underlying reference price?
- Is that discount still meaningful after liquidity and price impact?
- How much would a $500 transaction actually cost me?
- Are different tokenized versions of the same stock priced differently?
- Is today's premium unusual versus the asset's own history?
- Has an issuer changed a token multiplier after a corporate action?
- Does the on-chain token agree with the issuer's published information?

Existing dashboards show prices, premiums and liquidity as *separate* metrics. Parity connects them into one understandable experience.

## Core features

### 1. Tokenized equity market dashboard
A unified view of supported tokenized equities: token prices and underlying reference prices, premium/discount, volume and pool liquidity, supported Solana pools, historical data, traditional-market open/closed status, and data-freshness timestamps.

```
Premium (%) = ((Token Price − Reference Price) / Reference Price) × 100
```
Positive = premium, negative = discount. All comparisons account for token multipliers, currency and reference-price conventions.

### 2. Effective Cost Simulator *(flagship)*
**A displayed price is not the price you can get at your size.** Enter a hypothetical amount and Parity estimates the real execution cost using **Jupiter's routing quote** for the token's live Solana liquidity.

A token may show a 1% discount — but a $500 buy can incur price impact and fees that erase it. The simulator shows:
- Transaction amount and estimated tokens received
- Estimated average execution price
- Price impact and pool/routing fees
- **Estimated effective premium/discount** (the number that actually matters)
- Liquidity and quote freshness

> Estimates come from Jupiter route quotes and are not guaranteed execution. Parity labels every estimate with its assumptions and timestamp.

### 3. Cross-issuer asset comparison
One company can have several tokenized representations. Parity compares them side by side:

| Metric | Description |
|---|---|
| Underlying asset | The stock represented |
| Issuer / network | Who issues it, on which chain |
| Token address | Verified token identifier |
| Market price | Current token price |
| Premium / discount | vs. normalized reference |
| Liquidity | Available market liquidity |
| Effective cost | Estimated cost at a chosen size |
| Redemption info | Issuer redemption conditions |
| Data freshness | Age of latest data |

It distinguishes *price* differences from differences in issuer structure, legal arrangement and redemption rights.

### 4. Historical fair-value context
A premium shouldn't be read without history. Parity shows historical premium/discount charts, rolling average, percentile ranges, the asset's typical range, current deviation from it, and separate market-open vs market-closed behaviour where data allows. These are descriptive statistics, not predictions.

### 5. Plain-language market explanations
Parity translates observable conditions into short explanations, and never forces a conclusion when evidence is thin:
- **Market closed** — the underlying market is closed while the token keeps trading
- **Low liquidity** — pool liquidity is limited for the observed size
- **Large recent trade** — recent activity may explain the move
- **Stale reference price** — the equity reference hasn't updated recently
- **Pool divergence** — supported pools disagree materially
- **Unusual historical premium** — today's deviation is outside the typical range
- **Insufficient evidence** — not enough data to explain the gap

### 6. Corporate-action intelligence
xStocks use Solana's **Token-2022 Scaled UI Amount** extension: the issuer updates a multiplier to reflect splits, reverse splits and dividends, adjusting displayed balances while raw token amounts stay fixed. Parity reads that on-chain multiplier, logs changes over time, and flags split/dividend events.

Where an issuer publishes multiplier data, Parity also **reconciles** on-chain vs issuer-published values:

| Status | Meaning |
|---|---|
| Consistent | Values agree within comparison rules |
| Attention needed | A material difference was detected |
| Unavailable | Required information could not be retrieved |
| Not applicable | The check doesn't apply to this asset |

> If an issuer source isn't available, Parity still provides the on-chain multiplier-change log and event flags — it just marks the issuer-side comparison as *Unavailable* rather than inventing it.

### 7. Tokenized asset health monitor *(stretch)*
Tracks token/issuer signals over time: mint info, token program and extensions, authority and transfer controls, freeze/pause controls, metadata and multiplier changes, backing disclosures where published, and liquidity changes. Each check names its source, timestamp and limits. A metadata check is **not** proof of legal ownership, backing, solvency or redemption rights.

### 8. Parity Evidence Report
Brings every check together per asset — price, reference, premium, liquidity, effective cost, historical context, corporate-action info, on-chain metadata, issuer info, freshness, and outstanding limitations. Rather than an unexplained trust score, Parity **shows the evidence** behind each result.

---

## The Parity difference

**Discover → Compare → Simulate → Investigate → Understand**

| Typical tracker | Parity |
|---|---|
| Displays token prices | Compares them with underlying references |
| Shows a headline premium | Estimates the *effective* premium at your size |
| Displays liquidity | Connects liquidity to real transaction cost |
| Shows charts | Adds historical premium context |
| Lists assets | Compares representations of the *same* stock |
| Displays metadata | Reconciles issuer vs on-chain information |
| Shows gaps | Explains the likely reason for them |

The goal isn't more data — it's making existing data useful.

## How it works

1. **Market data** — CoinGecko provides tokenized-asset discovery and on-chain market data (prices, pools, liquidity, history).
2. **Reference price** — an equity data provider supplies the underlying stock price and market-session status.
3. **Analysis** — Parity normalizes prices, computes premiums, and builds historical distributions.
4. **Cost simulation** — Jupiter route quotes turn a hypothetical size into price impact, fees and an effective price.
5. **On-chain verification** — Solana RPC reads Token-2022 metadata (including Scaled UI multiplier).
6. **Issuer reconciliation** — issuer-published multiplier data is compared with on-chain values where available.
7. **Presentation** — results combine into asset pages, comparisons and evidence reports.

## Effective cost calculation

Parity separates the headline premium from the estimated transaction cost.

```
Headline premium:   P  = ((T − R) / R) × 100
Effective price:    E  = Total Estimated Cost / Estimated Tokens Received
Effective premium:  EP = ((E − R) / R) × 100
```
Where `T` = normalized token reference price, `R` = underlying equity reference price.

The estimate is driven by a **Jupiter quote** for the requested size, which returns the expected output amount, price impact and fees across live Solana routes — so Parity doesn't approximate concentrated-liquidity (Raydium CLMM, Orca Whirlpools) math by hand. The simulator distinguishes price impact, explicit fees, other known costs, and costs that can't be determined from available data, and labels each estimate with its assumptions and timestamp.

## Corporate-action reconciliation

For Token-2022 assets, displayed quantities can differ from raw balances because of the Scaled UI multiplier. Parity accounts for it when comparing representations.

Workflow:
1. Read the Token-2022 Scaled UI multiplier from Solana for the asset.
2. Record the value, source and observation timestamp; detect changes over time.
3. Where the issuer publishes multiplier data, retrieve it.
4. Normalize units and compare on-chain vs issuer-published.
5. Record the result and surface any discrepancy for investigation.

Each issuer integration carries its own documented interpretation rules — Parity doesn't assume every issuer uses the same corporate-action mechanism.

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | Next.js (App Router), TypeScript, Tailwind CSS |
| UI | shadcn/ui · Motion · TradingView Lightweight Charts |
| Backend | NestJS (REST API, services, scheduler) |
| Shared contract | `@parity/contract` — TypeScript types + Zod DTOs shared by frontend & backend |
| Database | PostgreSQL + Prisma (Supabase-hosted) |
| Market data | CoinGecko API (RWA + onchain) |
| Execution quotes | Jupiter Swap API (quote) |
| Reference price (optional) | Generic equity feed via `REFERENCE_PRICE_URL` |
| Blockchain | Solana (RPC, SPL Token / Token-2022) |
| Issuer data | xStocks / Backed public sources |
| Scheduled jobs | NestJS scheduler (`@nestjs/schedule`) |
| Deployment | Frontend on Vercel · Backend on a Node host (Railway / Render / Fly) |

The repo is a **pnpm monorepo**: a Next.js frontend (`apps/web`) and a NestJS backend (`apps/api`) share request/response types through a `packages/contract` package, so the API contract is typed end to end and can't drift between the two.

## Architecture

```text
         apps/web — Next.js + TypeScript (dashboard, charts)
                          |
                          |  HTTP · types shared via packages/contract
                          v
         apps/api — NestJS REST API
                          |
      +-------------------+-------------------+
      |                   |                   |
  Market module       Cost module      Asset-intelligence
  (CoinGecko)         (Jupiter quote)  (corporate actions)
      |                   |                   |
      +-------------------+-------------------+
                          |
                  Solana integration
                (RPC · Token-2022 metadata)
                          |
                 Issuer + reference data
               (xStocks data · equity prices)
                          |
             PostgreSQL + Prisma — snapshots & evidence
                          ^
                          |
              NestJS scheduler (@nestjs/schedule)
          periodic price / premium / reconciliation jobs
```

### Backend modules (NestJS)
`market` (CoinGecko) · `premium` · `effective-cost` (Jupiter) · `historical` · `solana` (RPC + Token-2022) · `corporate-action` · `reconciliation` · `explanation` · `jobs` (scheduler)

## MVP scope

Judging rewards something a reviewer can run end to end, so depth-on-core beats breadth-half-built:

- **Core (must demo):** dashboard · **Effective Cost Simulator** · plain-language explanations · cross-issuer comparison · historical fair-value band.
- **Signature wow (scoped to one asset):** corporate-action reconciliation demonstrated on an asset that actually had a split/dividend — not full integration across all assets.
- **Stretch:** health monitor, full evidence report across every asset, wallet connect.

CoinGecko stays visibly central (discovery, pricing, history, liquidity); Jupiter and the equity reference are supporting inputs.

## Getting started

### Prerequisites
- Node.js 20+ and pnpm
- CoinGecko API key (Analyst plan)
- A Solana RPC endpoint
- (optional) `REFERENCE_PRICE_URL` — an equity feed for premium vs the underlying stock
- A PostgreSQL database (Supabase or local)

### Install & run
```bash
git clone https://github.com/YOUR_USERNAME/parity.git
cd parity
pnpm install

# backend (NestJS) — api on :3001
cp apps/api/.env.example apps/api/.env
pnpm --filter @parity/api prisma migrate dev

# frontend (Next.js) — web on :3000
cp apps/web/.env.example apps/web/.env.local

# run both from the repo root
pnpm dev
```

### Scripts (root)
```bash
pnpm dev        # run web + api together
pnpm build      # build all workspaces
pnpm lint       # lint all workspaces
pnpm typecheck  # TypeScript checks across the monorepo

# target one app
pnpm --filter @parity/api dev
pnpm --filter @parity/web dev
```

## Environment variables

All secrets live in the **backend** only. The frontend holds nothing sensitive — it talks to the NestJS API.

`apps/api/.env`
```env
# CoinGecko (Analyst plan)
COINGECKO_API_KEY=
COINGECKO_BASE_URL=https://pro-api.coingecko.com/api/v3

# Jupiter (execution quotes) — free tier
JUPITER_BASE_URL=https://lite-api.jup.ag/swap/v1

# Optional: underlying equity reference price (URL template with {symbol}).
# Parity is CoinGecko-native; unset means assets list without a premium.
REFERENCE_PRICE_URL=

# Solana
SOLANA_RPC_URL=

# Issuer integration (optional)
XSTOCKS_API_BASE_URL=

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/parity

# Scheduler (snapshot / reconciliation interval)
POLL_INTERVAL_SECONDS=60

PORT=3001
```

`apps/web/.env.local`
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**Security:** keep every API key in the backend; the frontend only ever sees `NEXT_PUBLIC_API_URL`; never commit `.env` or `.env.local`; validate and cache external responses server-side.

## Project structure

```text
parity/
├── apps/
│   ├── web/                        # @parity/web — Next.js frontend
│   │   └── src/
│   │       ├── app/                # dashboard, assets/[symbol], compare, simulator, intelligence
│   │       ├── components/         # dashboard, market, simulator, comparison, integrity
│   │       └── lib/                # typed API client (uses @parity/contract)
│   └── api/                        # @parity/api — NestJS backend
│       ├── src/
│       │   ├── market/             # CoinGecko discovery + market data
│       │   ├── premium/            # normalization + premium/discount
│       │   ├── effective-cost/     # Jupiter-quoted, size-aware cost
│       │   ├── historical/         # premium distributions / fair-value band
│       │   ├── solana/             # RPC + Token-2022 metadata reader
│       │   ├── corporate-action/   # multiplier log + reconciliation
│       │   ├── explanation/        # evidence-based market explanations
│       │   └── jobs/               # @nestjs/schedule cron tasks
│       └── prisma/                 # schema.prisma + migrations
├── packages/
│   └── contract/                   # @parity/contract — shared API types + Zod DTOs
├── pnpm-workspace.yaml
├── package.json
└── README.md
```

## Data sources

| Provider | Use |
|---|---|
| [CoinGecko](https://www.coingecko.com/) | RWA discovery and aggregated market data |
| [CoinGecko Onchain API](https://docs.coingecko.com/) | On-chain prices, pools, liquidity, trades, history |
| [Jupiter](https://dev.jup.ag/) | Size-aware execution quotes (price impact, fees) |
| [Solana](https://solana.com/) | Blockchain data and token metadata |
| [Token Extensions](https://solana.com/docs/tokens/extensions) | Token-2022 scaled UI amounts |
| [xStocks / Backed](https://xstocks.fi/) | Issuer metadata and multiplier information |
| Equity feed via `REFERENCE_PRICE_URL` (optional) | Underlying stock reference price + market status |
| [Supabase](https://supabase.com/docs) | Historical snapshots and app data |

CoinGecko attribution is displayed wherever its data appears, per CoinGecko's attribution guidelines. Coverage depends on provider availability, access and subscription limits.

## Data integrity and limitations

- A displayed price does not guarantee that price is available at any size.
- Pool liquidity is not the same as executable depth.
- A reference equity price can be stale or unavailable outside market sessions — Parity labels closed-market references as a previous-session close, never a live quote.
- Token multipliers must be interpreted per issuer and token standard.
- Corporate-action mechanisms differ between issuers.
- On-chain metadata does not establish legal ownership or full backing.
- Redemption and eligibility must be assessed separately.
- Historical premium ranges do not predict future prices.
- Explanations describe possible causes from available evidence; they are not guaranteed conclusions.

Parity shows sources, timestamps and unavailable checks rather than treating missing data as verified.

## Roadmap

### Phase 1 — Market intelligence (MVP)
- [ ] CoinGecko RWA + Solana pool discovery
- [ ] Tokenized equity dashboard
- [ ] Equity reference prices + market status
- [ ] Premium/discount calculations
- [ ] Historical premium charts + fair-value band

### Phase 2 — Effective cost (flagship)
- [ ] Transaction-size input
- [ ] Jupiter-quoted price impact + fees
- [ ] Effective execution price + effective premium
- [ ] Assumption & freshness disclosure

### Phase 3 — Asset intelligence
- [ ] Cross-issuer comparison
- [ ] Plain-language explanations
- [ ] Token-2022 multiplier reader + change log
- [ ] Corporate-action reconciliation (demo asset)
- [ ] Asset evidence report

### Phase 4 — Advanced context (stretch)
- [ ] Off-hours → next-open analysis
- [ ] Health-change history
- [ ] Wallet connect + personal holdings view
- [ ] Additional issuer integrations

## How CoinGecko API is used

CoinGecko is the core data engine — the product does not function without it.

- **Asset discovery** — `GET /coins/list?include_platform=true` scans the full
  coin list for tokenized stocks and reads each one's on-chain address per
  chain, building the supported-asset universe (hundreds of xStocks) with no
  hand-maintained list. (`CoinGeckoService.discoverSolanaTokens`)
- **Reference + aggregate price** — `GET /coins/{id}` (`market_data`) for the
  aggregate USD price, 24h change and volume. (`getTokenMarket`)
- **Per-chain addresses** — `GET /coins/{id}` `platforms` map powers the
  cross-chain venue comparison. (`getCoinPlatforms`)
- **On-chain pools (GeckoTerminal)** — `GET /onchain/networks/{network}/tokens/{address}/pools`
  for live DEX price, pool liquidity, 24h volume and trade counts. Queried
  across **Solana, Ethereum, BNB, Arbitrum, TON and more** for the venue
  comparison. (`getTokenVenue`, `getTopPool`)
- **Token OHLCV** — `GET /onchain/networks/solana/pools/{pool}/ohlcv/day` for the
  sparkline and price history. (`getSparkline`, `getPriceHistory`)
- **Token safety / intelligence** — `GET /onchain/networks/{network}/tokens/{address}/info`
  for GeckoTerminal trust score, holder count + concentration, honeypot and
  authority flags. (`getOnchainTokenInfo`)

Every number the UI shows — price, premium, liquidity, effective cost, venue
spread, portfolio value, token safety — is derived from these calls. Data is
attributed to CoinGecko in the app footer.

## How Solana is used

- **Wallet connect** — users connect a Solana wallet (Phantom); the app reads
  their token balances over RPC (`getTokenAccountsByOwner`, SPL + Token-2022)
  and shows their tokenized-stock positions with mark-to-market and realizable
  exit value. (`/portfolio/:owner`, `SolanaService.getTokenAccounts`)
- **On-chain token metadata** — Token-2022 program/decimals/extensions,
  scaled-UI multiplier (for corporate-action reconciliation) and mint/freeze
  authorities, read via Solana JSON-RPC `getAccountInfo`. (`SolanaService.getTokenInfo`)
- xStocks are Solana Token-2022 assets; all pricing and liquidity is sourced
  from their Solana DEX pools via CoinGecko's on-chain data.

## Hackathon track

**CoinGecko Long Tail Hackathon — Trading & Financial Markets.**

Parity uses CoinGecko market data and Solana on-chain information to make long-tail tokenized-equity markets more transparent through size-aware transaction-cost analysis, cross-market comparison, historical context, and evidence-based corporate-action checks. Its lens matches the track's: the numbers are right, and the risk is visible.

## Disclaimer

Parity is an informational market-intelligence platform. It does not provide personalized investment advice, execute trades, or guarantee that a displayed premium or discount can be captured. Tokenized assets carry distinct issuer structures, ownership rights, transfer restrictions and redemption conditions. Price differences can reflect market hours, liquidity, spreads, fees and data delays. Review issuer documentation before making financial decisions.

## License

MIT
