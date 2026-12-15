# Parity — demo storyboard

Everything needed to record the 3-minute video. Frames in this folder are clean
1080p captures of the **live** site. `parity-demo.mp4` is a silent slideshow of
them timed to the script — a backbone to narrate over, or a fallback.

> **For the strongest submission, screen-record the LIVE site** following the
> click-path below (real cursor + the slider drag sell it). Use the frames as
> your shot reference and the slideshow as a safety net.

| # | Frame | Time | On screen (live) | Voiceover |
|---|---|---|---|---|
| 1 | `01-landing.png` | 0:00–0:35 | Land on `/`, slow-scroll the hero + the live preview | *"You can now buy Apple, Nvidia, even gold — tokenized, on Solana, trading 24/7. There's just one problem. The price on the screen is almost never the price you actually pay — and nobody shows you the difference."* → *"This is Parity — a trading terminal for the long tail of tokenized real-world assets, running end to end on the CoinGecko API."* |
| 2 | `02-markets.png` | 0:35–1:08 | Click **Markets**; let it load; click **Stocks** tab, then **Most liquid** | *"Every tokenized asset on Solana, pulled straight from CoinGecko — no hand-maintained list. We classify each one, rank by real liquidity, show each with its logo… and something you won't find elsewhere: cross-chain parity."* |
| 3 | `03-truecost.png` | 1:08–1:45 | **True cost** → select Apple → drag amount **$500 → $50K** slowly | *"A headline price means nothing until you size your trade. Parity shows your true cost — price impact plus fees — from live pool depth and a real Jupiter quote. Small order, nearly free. Scale it up… and the cost climbs. That gap is the whole point."* |
| 4 | `04-arbitrage.png` | 1:45–2:12 | **Mispricing**; cursor down the ranked gaps | *"Because we price every asset across every chain, we scan for mispricings — the widest live gaps where the same stock is cheaper on one chain than another. A real cross-chain basis monitor."* |
| 5 | `05-asset-buy.png` | 2:12–2:48 | Open an asset → show on-chain/Token-2022 panel → scroll to **Buy** → wallet sign → **Open as a Solana Blink** | *"Found what you want? Buy it right here. Parity builds the transaction, your wallet signs it, Jupiter routes to the deepest pool — fully non-custodial. And every buy is also a Solana Blink: a shareable link that executes anywhere a Blink renders."* |
| 6 | back to `01-landing.png` | 2:48–3:00 | Cut to landing; "Powered by the CoinGecko API" badge | *"Discover, price, and buy the entire long tail of tokenized assets — in one place, powered end to end by CoinGecko. That's Parity."* |

## Capture the Blink yourself
dial.to blocks headless browsers (Cloudflare), so the Blink frame couldn't be
auto-captured. In **your own browser**, open:

```
https://dial.to/?action=solana-action:https://parity-production-a339ac91.up.railway.app/actions/buy/AAPLx
```

It renders a "Buy AAPLx" Blink card with $25 / $50 / $100 buttons — record that
for beat 5. (It's your most novel 10 seconds; make sure it's in the cut.)

## Recording checklist
- Pre-warm the backend ~30 min ahead so Markets shows the full universe.
- Fund a wallet with a few dollars of USDC (mainnet) for a real buy, or stop at the signature screen.
- Hide the bookmarks bar, 100% zoom, full-screen, cursor-highlight on.
- Record screen and VO separately, then sync.
- One low electronic music bed at ~15%. Burn in captions (judges watch muted first).

## VO delivery
Confident and calm — let the product impress. Drop your pitch on the last few
words of each section. Honor the three `[beat]` pauses; the silence sells.
