import type { Metadata } from "next";
import { Container } from "@/components/shared/section";
import { PortfolioView } from "@/components/portfolio/portfolio-view";

export const metadata: Metadata = {
  title: "Portfolio",
  description:
    "Connect a Solana wallet to value your tokenized-stock positions and see the realizable exit value after on-chain price impact, priced from CoinGecko.",
};

export default function PortfolioPage() {
  return (
    <div className="pt-28 pb-24 sm:pt-32">
      <Container>
        <PortfolioView />
      </Container>
    </div>
  );
}
