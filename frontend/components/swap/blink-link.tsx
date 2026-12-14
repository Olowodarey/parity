import { ArrowUpRight } from "lucide-react";

const RAW = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "");
const API_BASE = RAW && !/^https?:\/\//i.test(RAW) ? `https://${RAW}` : RAW;

/**
 * Opens this asset's buy as a Solana Blink (shareable Action link) in dial.to —
 * the same non-custodial Jupiter transaction, playable from anywhere a Blink
 * renders. Hidden when no live backend is configured.
 */
export function BlinkLink({ symbol }: { symbol: string }) {
  if (!API_BASE) return null;
  const action = `${API_BASE}/actions/buy/${symbol}`;
  const href = `https://dial.to/?action=solana-action:${encodeURIComponent(action)}`;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 text-sm text-accent transition-colors hover:text-ink"
    >
      Open as a Solana Blink
      <ArrowUpRight className="size-3.5" aria-hidden />
    </a>
  );
}
