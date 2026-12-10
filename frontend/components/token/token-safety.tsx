"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/shared/card";
import { Badge } from "@/components/shared/badge";
import { fetchTokenIntel } from "@/lib/api-client";
import { cn } from "@/lib/cn";
import type { TokenIntel } from "@/lib/types";

type Tone = "pos" | "warn" | "neg" | "muted";

const toneText: Record<Tone, string> = {
  pos: "text-pos",
  warn: "text-warn",
  neg: "text-neg",
  muted: "text-ink",
};

function Stat({
  label,
  value,
  tone = "muted",
  hint,
}: {
  label: string;
  value: string;
  tone?: Tone;
  hint?: string;
}) {
  return (
    <div className="rounded-[var(--radius-card)] border border-line bg-panel/50 px-4 py-3">
      <div className="text-xs text-faint">{label}</div>
      <div className={cn("mt-1 font-mono text-lg font-semibold tabular-nums", toneText[tone])}>
        {value}
      </div>
      {hint && <div className="mt-0.5 text-xs text-faint">{hint}</div>}
    </div>
  );
}

export function TokenSafety({
  mint,
  symbol,
  name,
}: {
  mint: string;
  symbol?: string;
  name?: string;
}) {
  const [intel, setIntel] = useState<TokenIntel | null>(null);
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    if (!mint) return;
    let cancelled = false;
    void (async () => {
      const res = await fetchTokenIntel(mint, symbol, name);
      if (cancelled) return;
      setIntel(res.data);
      setIsLive(!res.isDemo);
    })();
    return () => {
      cancelled = true;
    };
  }, [mint, symbol, name]);

  if (!intel) return null;

  const score = intel.gtScore;
  const scoreTone: Tone =
    score == null ? "muted" : score >= 60 ? "pos" : score >= 30 ? "warn" : "neg";
  const concentrated = intel.top10Pct != null && intel.top10Pct >= 80;
  const act = intel.activity24h;

  return (
    <Card className="p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="text-lg font-semibold text-ink">Token safety &amp; activity</h3>
        <div className="flex items-center gap-2">
          {intel.gtVerified && <Badge tone="teal">Verified</Badge>}
          {isLive ? <Badge tone="pos">Live</Badge> : <Badge tone="warn">Sample</Badge>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Stat
          label="GeckoTerminal score"
          value={score == null ? "—" : `${score.toFixed(0)}/100`}
          tone={scoreTone}
        />
        <Stat
          label="Holders"
          value={intel.holdersCount == null ? "—" : intel.holdersCount.toLocaleString("en-US")}
        />
        <Stat
          label="Top 10 hold"
          value={intel.top10Pct == null ? "—" : `${intel.top10Pct.toFixed(1)}%`}
          tone={concentrated ? "warn" : "muted"}
          hint={concentrated ? "concentrated" : undefined}
        />
        <Stat
          label="Honeypot"
          value={intel.isHoneypot == null ? "—" : intel.isHoneypot ? "Yes" : "No"}
          tone={intel.isHoneypot ? "neg" : "pos"}
        />
        <Stat
          label="Mint authority"
          value={intel.mintAuthority ? "Active" : "Renounced"}
          tone={intel.mintAuthority ? "warn" : "pos"}
          hint={intel.mintAuthority ? "can mint supply" : undefined}
        />
        <Stat
          label="Freeze authority"
          value={intel.freezeAuthority ? "Present" : "None"}
          tone={intel.freezeAuthority ? "warn" : "pos"}
          hint={intel.freezeAuthority ? "can freeze accounts" : undefined}
        />
      </div>

      {act && (
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Stat
            label="24h buys / sells"
            value={`${act.buys.toLocaleString("en-US")} / ${act.sells.toLocaleString("en-US")}`}
            tone={act.buys >= act.sells ? "pos" : "neg"}
          />
          <Stat
            label="24h traders"
            value={act.uniqueTraders.toLocaleString("en-US")}
            hint={`${act.buyers} buyers, ${act.sellers} sellers`}
          />
          <Stat
            label="Buy pressure"
            value={
              act.buys + act.sells === 0
                ? "—"
                : `${Math.round((act.buys / (act.buys + act.sells)) * 100)}%`
            }
            tone={act.buys >= act.sells ? "pos" : "neg"}
          />
        </div>
      )}

      <p className="mt-4 text-xs text-faint">
        Trust score, holders, authorities and trade activity from CoinGecko on-chain data.
      </p>
    </Card>
  );
}
