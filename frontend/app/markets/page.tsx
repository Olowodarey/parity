import type { Metadata } from "next";
import { Container } from "@/components/shared/section";
import { MarketsDashboard } from "@/components/markets/markets-dashboard";
import { NewcomerNote } from "@/components/markets/newcomer-note";

export const metadata: Metadata = {
  title: "Markets",
  description:
    "Live tokenized-asset markets on Solana — prices, cross-chain parity, liquidity and 24h activity, all from CoinGecko.",
};

export default function MarketsPage() {
  return (
    <div className="pt-28 pb-24 sm:pt-32">
      <Container>
        <NewcomerNote />
        <MarketsDashboard />
      </Container>
    </div>
  );
}
