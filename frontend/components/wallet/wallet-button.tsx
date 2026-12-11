"use client";

import { Button } from "@/components/shared/button";
import { useWallet } from "@/components/wallet/wallet-provider";
import { shortAddress } from "@/lib/format";
import { cn } from "@/lib/cn";

export function WalletButton({ className }: { className?: string }) {
  const { address, connecting, connect, disconnect } = useWallet();

  if (address) {
    return (
      <button
        type="button"
        onClick={() => void disconnect()}
        title="Disconnect wallet"
        className={cn(
          "inline-flex h-10 items-center gap-2 rounded-full border border-line-strong bg-card px-4 text-sm text-ink transition-colors hover:border-accent/60 hover:bg-card-raised",
          className,
        )}
      >
        <span className="size-1.5 rounded-full bg-pos" aria-hidden />
        <span className="font-mono">{shortAddress(address, 4, 4)}</span>
      </button>
    );
  }

  return (
    <Button
      size="md"
      onClick={() => void connect()}
      disabled={connecting}
      className={className}
    >
      {connecting ? "Connecting…" : "Connect wallet"}
    </Button>
  );
}
