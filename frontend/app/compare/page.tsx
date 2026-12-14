import type { Metadata } from "next";
import { Container } from "@/components/shared/section";
import { CompareView } from "@/components/markets/compare-view";

export const metadata: Metadata = {
  title: "Compare",
  description:
    "Compare tokenized assets side by side — price, cross-chain parity, liquidity and estimated cost to trade at a chosen size. All from CoinGecko.",
};

export default function ComparePage() {
  return (
    <div className="pt-28 pb-24 sm:pt-32">
      <Container>
        <CompareView />
      </Container>
    </div>
  );
}
