import type { Metadata } from "next";
import { Container } from "@/components/shared/section";
import { ArbitrageView } from "@/components/arbitrage/arbitrage-view";

export const metadata: Metadata = {
  title: "Mispricing scanner",
  description:
    "Live cross-chain price gaps for tokenized assets — buy cheap on one chain, richer on another, ranked by spread, from CoinGecko.",
};

export default function ArbitragePage() {
  return (
    <div className="pt-28 pb-24 sm:pt-32">
      <Container>
        <ArbitrageView />
      </Container>
    </div>
  );
}
