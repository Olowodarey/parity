"use client";

import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Section, SectionIntro } from "@/components/shared/section";
import { Card } from "@/components/shared/card";
import { StatusDot, DemoBadge } from "@/components/shared/badge";
import { ButtonLink } from "@/components/shared/button";
import { Reveal } from "@/components/shared/reveal";
import { fetchArbitrage } from "@/lib/api-client";
import { demoArbScan } from "@/lib/mock-data";
import { formatUsd, formatCompactUsd } from "@/lib/format";
import type { ArbScan } from "@/lib/types";

/**
 * Landing showcase for the cross-chain mispricing scanner — the same asset
 * priced differently across chains. Renders sample opportunities immediately,
 * upgrades to live when the backend answers.
 */
export function MispricingSection() {
  const [data, setData] = useState<ArbScan>(() => demoArbScan(500));
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchArbitrage(500, 30, 1).then((env) => {
      if (cancelled) return;
      if (!env.isDemo && env.data.opportunities.length > 0) {
        setData(env.data);
        setIsLive(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const top = data.opportunities.slice(0, 4);

  return (
    <Section id="mispricing" tone="panel">
      <SectionIntro
        label="Cross-chain mispricing"
        title="The same asset, two prices, one scan."
        lead="A tokenized stock trades on Solana, Ethereum, BNB and more — often at different prices. Parity scans the most-liquid assets and ranks the widest live gaps between venues that can actually fill the trade. All from CoinGecko."
      />

      <Reveal className="mt-14">
        <Card className="p-6 sm:p-7">
          <div className="mb-5 flex items-center justify-between gap-3">
            <span className="text-sm font-medium text-ink">Widest cross-chain gaps now</span>
            {isLive ? <StatusDot tone="pos" pulse label="Live" /> : <DemoBadge />}
          </div>

          <div className="flex flex-col divide-y divide-line">
            {top.map((o) => (
              <div
                key={o.symbol}
                className="grid grid-cols-[1fr_auto] items-center gap-3 py-3.5 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1.6fr)_auto]"
              >
                <div className="min-w-0">
                  <div className="font-mono text-sm font-medium text-ink">{o.symbol}</div>
                  <div className="truncate text-xs text-faint">{o.name}</div>
                </div>
                <div className="hidden items-center gap-2 text-sm text-muted sm:flex">
                  <span className="text-ink">{o.buyNetworkLabel}</span>
                  <span className="nums text-xs text-faint">{formatUsd(o.buyPrice)}</span>
                  <ArrowRight className="size-3.5 text-faint" aria-hidden />
                  <span className="text-ink">{o.sellNetworkLabel}</span>
                  <span className="nums text-xs text-faint">{formatUsd(o.sellPrice)}</span>
                </div>
                <div className="text-right">
                  <span className="nums inline-block rounded-full bg-pos/10 px-2.5 py-1 text-sm font-medium text-pos">
                    +{o.spreadPct}%
                  </span>
                  <div className="mt-1 text-[0.7rem] text-faint">
                    {formatCompactUsd(o.tradableLiquidityUsd)} tradable
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <ButtonLink href="/arbitrage" variant="primary" size="md">
              Open the scanner
            </ButtonLink>
            <p className="text-xs text-faint">
              A monitor, not advice — capturing a gap needs bridging, fees and time.
            </p>
          </div>
        </Card>
      </Reveal>
    </Section>
  );
}
