import type { Metadata } from "next";
import { Container } from "@/components/shared/section";
import { MarketsDashboard } from "@/components/markets/markets-dashboard";

export const metadata: Metadata = {
  title: "Markets",
  description:
    "Live tokenized equity markets — token prices vs underlying references, premium/discount, liquidity and 24h activity.",
};

export default function MarketsPage() {
  return (
    <div className="pt-28 pb-24 sm:pt-32">
      <Container>
        <MarketsDashboard />
      </Container>
    </div>
  );
}
