# PARITY — 3:30 product demo (production kit)

**Title:** PARITY — Understand the Price. Discover the Real Cost.
**Spec:** 1920×1080 · 30 fps · **2:57** (177 s) · H.264 + AAC — tightened so there's no dead air between lines, and Scenes 3–4 are a concrete **AAPLx (Apple) walkthrough** so a viewer learns how to actually use the site.

## What's in this folder
| File | What it is |
|---|---|
| `parity-demo-subtitled.mp4` | **The finished video** — narration + real captures + branded cards + styled subtitles. Ready to watch/submit. |
| `parity-demo-clean.mp4` | Same video, **no burned-in subtitles** — use this as your master if you want to restyle subtitles in an editor. |
| `narration.mp3` | The full voice-over, already timed to the 3:30 timeline (neural TTS). |
| `parity-demo.srt` | Subtitles, synced. |
| `assets/` | The two branded cards (open + final) and the methodology capture. Product-page frames are in `../demo/` (`01-landing`, `02-markets`, `03-truecost`, `04-arbitrage`, `05-asset-buy`, `06-venues`). |

## How this was made — and its one honest limit
Everything here is real: the voice-over is generated and synced, every product screen is a **real capture of the live site** (parityhome.vercel.app), and the two title/closing cards use Parity's exact brand palette.

**The limit:** these are animated **stills**, not a live screen-recording with a moving cursor, scrolling and slider drags. To reach the cinematic brief (live interaction, 3D/stock b-roll, music, SFX) **finish it in an editor** using this kit as the backbone — the timeline below is built so you can drop a live screen recording on top of each scene's slot without re-timing anything.

## Timeline (approx — driven by the narration, no padding)
| # | Time | On screen | Narration (gist) | Music |
|---|---|---|---|---|
| 1 | 0:00–0:22 | Open card → the problem: "$366.50… but is it the price you'll pay?" | The displayed price hides liquidity, slippage, fees, venue differences | Suspenseful atmosphere |
| 2 | 0:22–0:47 | Landing page | Meet Parity — intelligence from CoinGecko + Solana | Deep cinematic impact on reveal |
| 3 | 0:47–1:10 | **Walkthrough:** Markets → **AAPLx** asset page | Follow one asset: search Apple, open it, read price + chart + Token-2022 | Subtle futuristic ambience |
| 4 | 1:10–1:36 | **Walkthrough:** True Cost with **Apple** at $3,000 | Set a size → price impact + fees + effective premium = the real cost | **Build intensity** |
| 5 | 1:36–2:06 | Across Chains → Mispricing Scanner | Compare venues; scan mispricings; quality/liquidity caveats | Peak |
| 6 | 2:06–2:31 | AAPLx Token-2022 panel → Methodology | Token metadata + methodology, sources, limitations | Resolve |
| 7 | 2:31–3:02 | Final brand card | Vision close + CTA → parityhome.vercel.app | Inspirational finish |

The sample asset is **Apple (AAPLx)** throughout Scenes 3, 4 and 6 — one asset carried end to end, so the video doubles as a mini how-to.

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
