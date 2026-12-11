"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/shared/card";
import { Button } from "@/components/shared/button";
import { Badge, StatusDot } from "@/components/shared/badge";
import { useWallet } from "@/components/wallet/wallet-provider";
import { fetchPortfolio } from "@/lib/api-client";
import { formatUsd, formatSignedPct, formatCompactUsd, shortAddress } from "@/lib/format";
import { cn } from "@/lib/cn";
import type { Portfolio } from "@/lib/types";

export function PortfolioView() {
  const { address, installed, connecting, connect, disconnect } = useWallet();
  const [data, setData] = useState<Portfolio | null>(null);
  const [isLive, setIsLive] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!address) return; // render gates on `address`, so no stale data shows
    let cancelled = false;
    void (async () => {
      setLoading(true);
      const res = await fetchPortfolio(address);
      if (cancelled) return;
      setData(res.data);
      setIsLive(!res.isDemo);
      setError(res.error);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [address]);

  const haircut =
    data && data.totalValueUsd > 0
      ? data.totalValueUsd - data.totalExitValueUsd
      : 0;
  const haircutPct =
    data && data.totalValueUsd > 0 ? (haircut / data.totalValueUsd) * 100 : 0;

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <h1 className="text-balance text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Your tokenized-stock positions
          </h1>
          <p className="mt-3 text-pretty text-lg leading-relaxed text-muted">
            Connect a Solana wallet to see what your xStocks are worth now — and what you&rsquo;d
            actually get if you sold, after on-chain price impact.
          </p>
        </div>
        {address ? (
          <div className="flex items-center gap-3">
            {isLive ? <StatusDot tone="pos" pulse label="Live" /> : <Badge tone="warn">Sample</Badge>}
            <span className="font-mono text-sm text-muted">{shortAddress(address, 4, 4)}</span>
            <Button variant="secondary" size="md" onClick={() => void disconnect()}>
              Disconnect
            </Button>
          </div>
        ) : (
          <Button size="lg" onClick={() => void connect()} disabled={connecting}>
            {connecting ? "Connecting…" : "Connect wallet"}
          </Button>
        )}
      </div>

      {!address && (
        <Card className="p-8 text-center">
          <p className="text-muted">
            {installed
              ? "Connect Phantom to load your positions. Balances are read on-chain; prices come from CoinGecko."
              : "No Solana wallet detected."}
          </p>
          {!installed && (
            <a
              href="https://phantom.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block text-accent hover:underline"
            >
              Get Phantom
            </a>
          )}
        </Card>
      )}

      {error && (
        <p className="rounded-lg border border-warn/30 bg-warn/10 px-4 py-3 text-sm text-warn">
          Could not load positions ({error}).
        </p>
      )}

      {address && data && (
        <>
          {/* Summary */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Card className="p-5">
              <div className="text-sm text-faint">Market value</div>
              <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-ink">
                {formatUsd(data.totalValueUsd)}
              </div>
              <div className="mt-1 text-xs text-faint">
                {data.holdingCount} {data.holdingCount === 1 ? "position" : "positions"}
              </div>
            </Card>
            <Card className="p-5">
              <div className="text-sm text-faint">If you sold now</div>
              <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-ink">
                {formatUsd(data.totalExitValueUsd)}
              </div>
              <div className="mt-1 text-xs text-faint">after price impact + fees</div>
            </Card>
            <Card className="p-5">
              <div className="text-sm text-faint">Exit cost</div>
              <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-warn">
                −{formatUsd(haircut)}
              </div>
              <div className="mt-1 text-xs text-faint">
                {formatSignedPct(-haircutPct)} of market value
              </div>
            </Card>
          </div>

          {data.holdingCount === 0 ? (
            <Card className="p-8 text-center text-muted">
              No tokenized stocks in this wallet.
            </Card>
          ) : (
            <Card className="overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse">
                <thead>
                  <tr className="text-sm text-faint">
                    <th scope="col" className="px-5 py-3.5 text-left font-medium">Asset</th>
                    <th scope="col" className="px-5 py-3.5 text-right font-medium">Units</th>
                    <th scope="col" className="px-5 py-3.5 text-right font-medium">Price</th>
                    <th scope="col" className="px-5 py-3.5 text-right font-medium">Value</th>
                    <th scope="col" className="px-5 py-3.5 text-right font-medium">Premium</th>
                    <th scope="col" className="px-5 py-3.5 text-right font-medium">Exit impact</th>
                    <th scope="col" className="px-5 py-3.5 text-right font-medium">If sold</th>
                  </tr>
                </thead>
                <tbody className={cn(loading && "opacity-60")}>
                  {data.holdings.map((h) => (
                    <tr key={h.mint} className="border-t border-line">
                      <td className="px-5 py-4 text-left">
                        <div className="font-medium text-ink">{h.symbol}</div>
                        <div className="text-xs text-faint">{h.name}</div>
                      </td>
                      <td className="px-5 py-4 text-right font-mono tabular-nums text-muted">
                        {h.units.toLocaleString("en-US", { maximumFractionDigits: 4 })}
                      </td>
                      <td className="px-5 py-4 text-right font-mono tabular-nums text-muted">
                        {formatUsd(h.tokenPrice)}
                      </td>
                      <td className="px-5 py-4 text-right font-mono tabular-nums text-ink">
                        {formatUsd(h.valueUsd)}
                      </td>
                      <td
                        className={cn(
                          "px-5 py-4 text-right font-mono tabular-nums",
                          h.premiumPct == null
                            ? "text-faint"
                            : h.premiumPct > 0
                              ? "text-warn"
                              : "text-pos",
                        )}
                      >
                        {formatSignedPct(h.premiumPct)}
                      </td>
                      <td className="px-5 py-4 text-right font-mono tabular-nums text-warn">
                        −{formatSignedPct(h.priceImpactPct).replace("+", "")}
                      </td>
                      <td className="px-5 py-4 text-right font-mono tabular-nums text-muted">
                        {formatUsd(h.exitValueUsd)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )}

          <p className="text-sm text-faint">
            Balances read from Solana ({formatCompactUsd(data.totalValueUsd)} across{" "}
            {data.holdingCount} xStocks); prices, liquidity and exit impact from CoinGecko.
            {!isLive && " Showing sample data — connect a backend for live balances."}
          </p>
        </>
      )}
    </div>
  );
}
