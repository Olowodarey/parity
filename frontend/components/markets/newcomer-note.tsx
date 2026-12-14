"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";

const KEY = "parity-newcomer-dismissed";

/**
 * A one-time, plain-language orientation for people new to crypto: browsing is
 * free and needs nothing; buying needs a wallet. Dismissible, remembered in
 * localStorage. Visible by default so it still reads with scripting off.
 */
export function NewcomerNote() {
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      if (localStorage.getItem(KEY) === "1") setDismissed(true);
    });
  }, []);

  if (dismissed) return null;

  return (
    <div className="mb-8 flex items-start justify-between gap-4 rounded-[var(--radius-card)] border border-line bg-card/60 px-5 py-4">
      <p className="text-pretty text-sm leading-relaxed text-muted">
        <span className="font-medium text-ink">New here?</span> Browsing Parity is
        free and needs nothing — every price, cost and parity figure is live from
        CoinGecko. To actually buy a token you&rsquo;ll need a Solana wallet (like
        Phantom) with some USDC; Parity only builds the transaction, your wallet
        signs it.
      </p>
      <button
        type="button"
        onClick={() => {
          localStorage.setItem(KEY, "1");
          setDismissed(true);
        }}
        aria-label="Dismiss"
        className="-mr-1 -mt-1 grid size-7 shrink-0 place-items-center rounded-md text-faint transition-colors hover:text-ink"
      >
        <X className="size-4" aria-hidden />
      </button>
    </div>
  );
}
