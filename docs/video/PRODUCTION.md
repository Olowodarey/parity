# PARITY — 3:30 product demo (production kit)

**Title:** PARITY — Understand the Price. Discover the Real Cost.
**Spec:** 1920×1080 · 30 fps · exactly **3:30** (210.0 s) · H.264 + AAC

## What's in this folder
| File | What it is |
|---|---|
| `parity-demo-3m30-subtitled.mp4` | **The finished video** — narration + real captures + branded cards + styled subtitles. Ready to watch/submit. |
| `parity-demo-3m30-clean.mp4` | Same video, **no burned-in subtitles** — use this as your master if you want to restyle subtitles in an editor. |
| `narration.mp3` | The full voice-over, already timed to the 3:30 timeline (neural TTS). |
| `parity-demo.srt` | Subtitles, synced. |
| `assets/` | The two branded cards (open + final) and the methodology capture. Product-page frames are in `../demo/` (`01-landing`, `02-markets`, `03-truecost`, `04-arbitrage`, `05-asset-buy`, `06-venues`). |

## How this was made — and its one honest limit
Everything here is real: the voice-over is generated and synced, every product screen is a **real capture of the live site** (parityhome.vercel.app), and the two title/closing cards use Parity's exact brand palette.

**The limit:** these are animated **stills**, not a live screen-recording with a moving cursor, scrolling and slider drags. To reach the cinematic brief (live interaction, 3D/stock b-roll, music, SFX) **finish it in an editor** using this kit as the backbone — the timeline below is built so you can drop a live screen recording on top of each scene's slot without re-timing anything.

## Timeline (exact — scene boundaries are locked)
| # | Time | On screen | Narration (gist) | Music |
|---|---|---|---|---|
| 1 | 0:00–0:25 | Open card → the problem: "$366.50… but is it the price you'll pay?" | The displayed price hides liquidity, slippage, fees, venue differences | Suspenseful atmosphere |
| 2 | 0:25–0:50 | Landing page | Meet Parity — intelligence from CoinGecko + Solana | Deep cinematic impact on reveal |
| 3 | 0:50–1:20 | Markets page | Discover assets, prices, liquidity — one starting point | Subtle futuristic ambience |
| 4 | 1:20–1:55 | True Cost page | Size, liquidity, price impact, slippage, fees → effective premium | **Build intensity** |
| 5 | 1:55–2:35 | Across Chains (0:20) → Mispricing Scanner (0:20) | Compare venues; scan mispricings; quality/liquidity caveats | Peak |
| 6 | 2:35–3:00 | Asset detail / Token-2022 (0:12) → Methodology (0:13) | Token metadata + methodology, sources, limitations | Resolve |
| 7 | 3:00–3:30 | Final brand card | Vision close + CTA → parityhome.vercel.app | Inspirational finish |

## To upgrade to a live-interaction cut (recommended for the win)
1. Open the clean master (`parity-demo-3m30-clean.mp4`) or `narration.mp3` on your timeline.
2. For scenes **2–6**, screen-record the live site doing the real action, and lay it over that scene's slot:
   - S3 Markets: scroll the table, click **Stocks**, click **Most liquid**.
   - S4 True Cost: select **Apple (AAPLx)**, drag the size **$500 → $50K** so the cost climbs on camera.
   - S5: open **Across chains**, then **Mispricing** — cursor down the gaps and the **Data quality** chips.
   - S6: open an asset page (Token-2022 panel), then **Methodology**.
   The narration already pauses correctly for each; just match the action to the words.
3. Add **music** (cues above) at ~15% under the voice, and subtle UI click SFX on page changes.
4. Add cross-dissolves at the scene cuts (0.4–0.6 s) and a slow push-in (Ken Burns) on the static cards.
5. Re-add subtitles from `parity-demo.srt` and **tint key phrases blue** (`#38BDF8`) — e.g. "True Cost", "effective premium", "Discover the Real Cost."

## Subtitle style (as burned)
White 36 px bold, translucent dark box, bottom-centre. Brand blue `#38BDF8` for emphasis (do the blue in your editor — SRT can't color per-word).

## Voice-over
Generated with a neural TTS (clear, documentary-neutral). For a deeper, human read, re-record the lines in `../demo/storyboard.md` / the script and swap `narration.mp3`; the scene timings still fit within each slot.

## Final screen
PARITY · "Understand the Price. Discover the Real Cost." · parityhome.vercel.app · clean fade-out (already in the cut).

## Export (if you re-render)
`H.264 high, 1920×1080, 30fps, ~8–12 Mbps, AAC 192 kbps, faststart.`
