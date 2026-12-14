"use client";

import { useState } from "react";
import { VersionedTransaction } from "@solana/web3.js";
import { Card } from "@/components/shared/card";
import { Button } from "@/components/shared/button";
import { Badge } from "@/components/shared/badge";
import { useWallet } from "@/components/wallet/wallet-provider";
import { buildBuy } from "@/lib/api-client";
import { formatUsd } from "@/lib/format";
import type { SwapBuild } from "@/lib/types";

type State =
  | { k: "idle" }
  | { k: "building" }
  | { k: "review"; build: SwapBuild }
  | { k: "signing"; build: SwapBuild }
  | { k: "done"; signature: string; build: SwapBuild }
  | { k: "error"; message: string };

function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

export function BuyButton({ symbol, amountUsd }: { symbol: string; amountUsd: number }) {
  const { address, connect, connecting, signAndSend } = useWallet();
  const [state, setState] = useState<State>({ k: "idle" });

  if (!address) {
    return (
      <div>
        <Button size="lg" onClick={() => void connect()} disabled={connecting}>
          {connecting ? "Connecting…" : `Connect wallet to buy ${symbol}`}
        </Button>
        <p className="mt-2 text-xs text-faint">
          You&rsquo;ll need a Solana wallet (like Phantom) with USDC. Non-custodial —
          your wallet signs, Parity never holds funds.
        </p>
      </div>
    );
  }

  const startBuy = async () => {
    setState({ k: "building" });
    const res = await buildBuy(symbol, amountUsd, address);
    if (!res.data) {
      setState({ k: "error", message: res.error ?? "Could not build the buy" });
      return;
    }
    setState({ k: "review", build: res.data });
  };

  const confirm = async (build: SwapBuild) => {
    setState({ k: "signing", build });
    try {
      const tx = VersionedTransaction.deserialize(base64ToBytes(build.swapTransaction));
      const signature = await signAndSend(tx);
      setState({ k: "done", signature, build });
    } catch (e) {
      setState({ k: "error", message: e instanceof Error ? e.message : "Transaction rejected" });
    }
  };

  if (state.k === "review" || state.k === "signing") {
    const b = state.build;
    return (
      <Card className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <span className="font-semibold text-ink">Review your buy</span>
          <Badge tone="teal">via Jupiter</Badge>
        </div>
        <dl className="space-y-2 text-sm">
          <Row label="You pay" value={formatUsd(b.inUsd)} />
          <Row label="You receive" value={`≈ ${b.outUnits} ${b.symbol}`} />
          <Row label="Price per token" value={formatUsd(b.pricePerToken)} />
          <Row label="Price impact" value={`${b.priceImpactPct}%`} />
          <Row label="Max slippage" value={`${(b.slippageBps / 100).toFixed(2)}%`} />
        </dl>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            size="lg"
            onClick={() => void confirm(b)}
            disabled={state.k === "signing"}
          >
            {state.k === "signing" ? "Approve in your wallet…" : "Confirm & sign"}
          </Button>
          <Button
            variant="secondary"
            size="lg"
            onClick={() => setState({ k: "idle" })}
            disabled={state.k === "signing"}
          >
            Cancel
          </Button>
        </div>
        <p className="mt-3 text-xs text-faint">
          Non-custodial: your wallet signs and sends. Parity never holds your funds.
        </p>
      </Card>
    );
  }

  if (state.k === "done") {
    return (
      <Card className="p-5">
        <p className="font-semibold text-pos">Order sent ✓</p>
        <p className="mt-1 text-sm text-muted">
          Bought ≈ {state.build.outUnits} {state.build.symbol} for {formatUsd(state.build.inUsd)}.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <a
            href={`https://solscan.io/tx/${state.signature}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-accent hover:underline"
          >
            View transaction
          </a>
          <Button variant="secondary" size="md" onClick={() => setState({ k: "idle" })}>
            Buy again
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div>
      <Button size="lg" onClick={() => void startBuy()} disabled={state.k === "building"}>
        {state.k === "building" ? "Getting best route…" : `Buy ${formatUsd(amountUsd)} of ${symbol}`}
      </Button>
      {state.k === "error" && (
        <p className="mt-2 text-sm text-neg">Could not buy: {state.message}</p>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-muted">{label}</dt>
      <dd className="font-mono tabular-nums text-ink">{value}</dd>
    </div>
  );
}
