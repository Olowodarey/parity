/** Formatting helpers. All use fixed options so output is stable across renders. */

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Em dash shown wherever a value is unavailable (e.g. a missing reference). */
export const UNAVAILABLE = "—";

export function formatUsd(value: number | null | undefined): string {
  if (value == null) return UNAVAILABLE;
  return usd.format(value);
}

/** Compact money, e.g. $1.84M, $612K. */
export function formatCompactUsd(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(0)}K`;
  return `$${value.toFixed(0)}`;
}

/** Signed percentage, e.g. +0.42%, −1.52% (uses a real minus sign). */
export function formatSignedPct(value: number | null | undefined, digits = 2): string {
  if (value == null) return UNAVAILABLE;
  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  return `${sign}${Math.abs(value).toFixed(digits)}%`;
}

export function formatPct(value: number, digits = 2): string {
  return `${value.toFixed(digits)}%`;
}

/** Shorten a Solana address for display: Xsb…zJp */
export function shortAddress(address: string, lead = 4, tail = 4): string {
  if (address.length <= lead + tail + 1) return address;
  return `${address.slice(0, lead)}…${address.slice(-tail)}`;
}

export const MARKET_STATUS_LABEL: Record<string, string> = {
  open: "Market open",
  closed: "Market closed",
  pre_market: "Pre-market",
  after_hours: "After hours",
};
