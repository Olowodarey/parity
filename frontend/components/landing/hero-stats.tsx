"use client";

import { useEffect, useState } from "react";
import { Container } from "@/components/shared/section";
import { StatusDot, DemoBadge } from "@/components/shared/badge";
import { fetchOverview } from "@/lib/api-client";
import { DEMO_OVERVIEW } from "@/lib/mock-data";
import { formatCompactUsd } from "@/lib/format";
import type { Overview } from "@/lib/types";

/**
 * Live proof bar under the hero: real market stats from the backend
 * (/market/overview). Renders bundled sample numbers immediately, then upgrades
 * in place to "Live" when the backend returns real data — so the landing itself
 * demonstrates the product working. Never shows sample as live.
 */
export function HeroStats() {
  const [data, setData] = useState<Overview>(DEMO_OVERVIEW);
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchOverview().then((env) => {
      if (cancelled) return;
      if (!env.isDemo) {
        setData(env.data);
        setIsLive(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const stats = [
    { label: "Tokenized assets", value: data.assetsCount.toLocaleString() },
    { label: "Cross-chain gaps", value: data.crossChainGapCount.toLocaleString() },
    { label: "Pool liquidity", value: formatCompactUsd(data.totalLiquidityUsd) },
    { label: "24h volume", value: formatCompactUsd(data.totalVolume24hUsd) },
  ];

  return (
    <Container className="-mt-4 pb-10 sm:pb-14">
      <div className="rounded-[var(--radius-panel)] border border-line bg-panel/60 p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2 text-xs text-faint">
          {isLive ? (
            <StatusDot tone="pos" pulse label="Live from CoinGecko" />
          ) : (
            <DemoBadge />
          )}
        </div>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label}>
              <dd className="nums text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                {s.value}
              </dd>
              <dt className="mt-1 text-sm text-muted">{s.label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </Container>
  );
}
