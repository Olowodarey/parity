# Parity — Discover, price, and buy the long tail of tokenized assets on Solana

**Find a tokenized stock, ETF or commodity → see its true cost at your size → check it across chains → buy it, non-custodially — all powered by the CoinGecko API.**

Parity is a trading and research terminal for **tokenized real-world assets (RWA)** on Solana — xStocks and sibling issuers. It discovers the whole universe (800+ assets) from CoinGecko, shows what each one *actually* costs to trade at your size, compares its price across every chain it lists on, and lets you buy it with a connected wallet.

Built for the **CoinGecko × Superteam "Long Tail" — Trading & Financial Markets** track.

> 🔗 **Live app:** https://parityhome.vercel.app · **API:** https://parity-production-a339ac91.up.railway.app

## Screens

![Parity — trade the long tail of tokenized assets at their true price, all from CoinGecko](docs/screenshots/landing.png)

<table>
<tr>
<td width="50%"><img src="docs/screenshots/markets.png" alt="Markets — 800+ tokenized assets with logos and cross-chain parity"><br><strong>Markets</strong> — 800+ assets discovered from CoinGecko, with company logos, cross-chain parity, category tabs and Top-100 scope.</td>
<td width="50%"><img src="docs/screenshots/true-cost.png" alt="True cost simulator"><br><strong>True cost</strong> — your effective cost at any size, from live Solana pool depth and a Jupiter route quote.</td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/venues.png" alt="Across chains — per-venue price comparison"><br><strong>Across chains</strong> — the same asset priced on every chain it trades on, deepest-liquidity first.</td>
<td width="50%"><img src="docs/screenshots/arbitrage.png" alt="Cross-chain mispricing scanner"><br><strong>Mispricing scanner</strong> — the widest live cross-chain price gaps between venues that can actually fill a trade.</td>
</tr>
</table>

---

## Table of contents

- [What it does](#what-it-does)
- [How CoinGecko API is used](#how-coingecko-api-is-used)
- [How Solana is used](#how-solana-is-used)
- [Architecture](#architecture)
- [API endpoints](#api-endpoints)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Data integrity and limitations](#data-integrity-and-limitations)
- [Built during the hackathon](#built-during-the-hackathon)
- [Disclaimer](#disclaimer)

---

## What it does

The complete loop a trader needs — **find → size → execute → manage** — for tokenized RWA on Solana:

### 1. Discover the whole universe — `/markets`
Discovers **800+ tokenized assets** live from CoinGecko (no hand-maintained list) and classifies each as a **stock, ETF, commodity, or index**. Each row shows the asset's **company logo** and its **cross-chain parity** — how far the Solana price sits from the same token on the deepest other chain. Category tabs, "Top 100 / 250 / All" scope, sort presets (most liquid, top gainers/losers, most active), a tradeable-liquidity filter, search, and pagination. Every row is clickable.

### 2. True cost at your size — `/true-cost`
A displayed price is not the price you get. Enter an amount and Parity shows the **effective cost** — headline premium vs. **price impact + fees** from the token's live Solana pool depth (and a live Jupiter route quote where available). The gap between the headline and the effective premium *is* the product.

### 3. Across chains — `/venues`
The same xStock trades on **Solana, Ethereum, BNB, Arbitrum, TON and more** at different prices. Parity ranks every venue by price and liquidity and flags which chains can actually absorb your trade — so you see where it's genuinely cheapest, not thin-pool mirages.

### 4. Mispricing scanner — `/arbitrage`
Scans the most-liquid assets and ranks the **widest live cross-chain price gaps** between venues that can both fill the trade — a cross-chain basis monitor. A deepest-venue price anchor excludes broken thin-pool data.

### 5. Your positions — `/portfolio`
Connect a Solana wallet to value your tokenized-stock holdings at market, and see the **realizable exit value** after on-chain price impact — the honest "what you'd actually get if you sold now."

### 6. Buy it — non-custodial, via Jupiter (+ a Solana Blink)
On `/true-cost` and every asset's detail page, **buy at the shown size** on the deepest Solana route. Parity builds the transaction; **your wallet signs and sends it — Parity never holds funds or signs.** The same buy is also exposed as a **Solana Action / Blink** (`/actions/buy/:symbol`), so a tokenized-stock purchase is shareable and executable anywhere a Blink renders.

### 7. Token safety & extras
A per-asset **safety panel** (GeckoTerminal trust score, holder concentration, honeypot + authority flags, 24h trade activity), price **alerts** on effective cost, and interactive price charts with a crosshair tooltip.

---

## How CoinGecko API is used

CoinGecko is the data engine — Parity does not function without it. Every number shown is derived from these calls:

| Feature | CoinGecko endpoint |
|---|---|
| Discover the 800+ asset universe + per-chain addresses | `GET /coins/list?include_platform=true` |
| Aggregate price, 24h change / volume | `GET /coins/{id}` (`market_data`) |
| Per-chain token addresses (cross-chain) | `GET /coins/{id}` (`platforms`) |
| Asset logos | `GET /coins/{id}` (`image`) |
| Live DEX price, pool liquidity, 24h volume & trades — **across Solana, Ethereum, BNB, Arbitrum, TON…** | `GET /onchain/networks/{network}/tokens/{address}/pools` |
| On-chain token price / reserves | `GET /onchain/networks/solana/tokens/{mint}` |
| Price history + sparkline | `GET /onchain/networks/solana/pools/{pool}/ohlcv/day` |
| Token trust score, holders, honeypot & authority flags | `GET /onchain/networks/{network}/tokens/{address}/info` |

The cross-chain venue comparison and mispricing scanner query GeckoTerminal pools across **multiple networks**, which is the deepest use of the on-chain API. Data is attributed to CoinGecko in the app footer per their branding guide.

## How Solana is used

- **Wallet connect** — users connect a Solana wallet (Phantom); the app reads their token balances over RPC (`getTokenAccountsByOwner`, SPL + Token-2022) to build the portfolio view. (`/portfolio/:owner`)
- **Non-custodial execution** — the buy flow builds a USDC→token swap via Jupiter and the **user's own wallet signs and sends it** (`VersionedTransaction` + Phantom `signAndSendTransaction`). Parity never takes custody.
- **Solana Actions / Blinks** — the buy is also a spec-compliant Action (`GET`/`POST /actions/buy/:symbol`, with `actions.json` and the Action headers), so it unfurls into a one-click **Blink** (e.g. via dial.to) that returns the same non-custodial transaction.
- **On-chain token metadata** — Token-2022 program/decimals/extensions, the scaled-UI multiplier, and mint/freeze authorities, read via Solana JSON-RPC `getAccountInfo`.
- All pricing and liquidity is sourced from each asset's **Solana DEX pools** via CoinGecko's on-chain data; xStocks are Solana Token-2022 assets.

---

## Architecture

```
frontend/  Next.js 16 (App Router), React 19, Tailwind v4, TypeScript
           Zod-validated API client; every live response is parsed before render.
backend/   NestJS 11. Providers: CoinGecko (REST + on-chain), Solana RPC, Jupiter.
           Dynamic asset discovery, a background cache that keeps the full
           universe warm in Postgres, and the feature modules below.
```

- **Provenance everywhere:** responses carry a live/sample flag; on any failure the UI falls back to clearly-labelled sample data and **never shows fabricated values as live**.
- **Resilient discovery:** the asset universe is discovered once and cached; a network blip serves the last known universe instead of regressing.
- **Background warm cache:** a scheduler rolls through the universe building market rows into Postgres, so `/market/assets` serves hundreds of assets from one query.

## API endpoints

```
GET  /market/assets | /market/ticker | /market/overview | /premium/:symbol
GET  /effective-cost/estimate?symbol=&notional=
GET  /venues/:symbol?notional=
GET  /arbitrage?limit=&notional=&minSpread=
GET  /portfolio/:owner
POST /swap/buy                      (non-custodial buy tx build, via Jupiter)
GET  /token/:mint                   (safety / intelligence)
GET  /historical/:symbol | /explanation/:symbol | /corporate-actions/:symbol | /solana/asset/:mint
POST /alerts | GET /alerts?email= | GET/DELETE /alerts/:token
```

## Getting started

Prerequisites: Node 20+, pnpm, a CoinGecko API key (Analyst plan), ideally a dedicated Solana RPC, and Postgres (optional — enables the warm cache, portfolio history and alerts).

```bash
# backend
cd backend && cp .env.example .env     # fill COINGECKO_API_KEY, SOLANA_RPC_URL, DATABASE_URL
pnpm install && pnpm start:dev         # :4000

# frontend (new terminal)
cd frontend
echo 'NEXT_PUBLIC_API_URL=http://localhost:4000' > .env.local
pnpm install && pnpm dev               # :3000
```

Open http://localhost:3000. Without `NEXT_PUBLIC_API_URL` the UI runs on bundled sample data (clearly flagged).

## Environment variables

Backend (`backend/.env`):

```bash
PORT=4000                                            # host-injected on Railway/etc.
CORS_ORIGIN=https://your-frontend.vercel.app,http://localhost:3000

COINGECKO_API_BASE=https://pro-api.coingecko.com/api/v3
COINGECKO_API_KEY=CG-xxxxxxxx                        # required for live data
COINGECKO_API_KEY_HEADER=x-cg-pro-api-key            # Demo plan: x-cg-demo-api-key
COINGECKO_RWA_MATCH=xstock,bstock,prestock,openstock,rstock   # discovery terms

SOLANA_RPC_URL=https://...                           # a dedicated RPC is recommended
JUPITER_BASE_URL=https://lite-api.jup.ag/swap/v1     # free, no key
DATABASE_URL=postgres://...                          # optional (cache / alerts)
REFERENCE_PRICE_URL=                                 # optional equity feed for stock-vs-token premium
```

Frontend (`frontend/.env.local`): `NEXT_PUBLIC_API_URL=https://<backend-url>` — **must include `https://`**.

## Data integrity and limitations

- **No invented data.** Prices, liquidity and token data come from CoinGecko; an asset with no real Solana pool is skipped, never faked. A failed live fetch falls back to labelled sample data.
- **Premium vs. the underlying stock is optional.** CoinGecko prices the *tokenized* asset, not the NASDAQ share, so a premium-vs-real-stock figure only appears (on the detail/compare views) when an equity feed (`REFERENCE_PRICE_URL`) is configured. Parity's native signal — shown everywhere, 24/7, from CoinGecko alone — is the **cross-chain parity** and **effective cost**, which need no equity feed.
- **Estimates are labelled.** Effective cost is a transparent price-impact model (or a live Jupiter quote), not a guaranteed execution.
- **Arbitrage is a monitor, not advice.** Capturing a cross-chain gap requires bridging, fees, slippage and time.

## Built during the hackathon

Everything in [What it does](#what-it-does) was built during the build window (Dec 1, 2026 onward): dynamic CoinGecko discovery of the RWA universe, asset categorization, the effective-cost engine, cross-chain venue comparison, the mispricing scanner, Solana wallet connect, the portfolio view, the non-custodial Jupiter buy flow, the token-safety panel, price alerts, and the full dashboard UI.

## Disclaimer

Parity is an informational research and trading tool. It does not provide investment, legal or tax advice. Trades are **non-custodial** — you sign and send your own transactions. Tokenized assets carry distinct issuer structures, transfer restrictions and redemption conditions; price differences can reflect liquidity, fees, market hours and data delays. Review issuer documentation before trading.

## License

MIT
