import type { Metadata } from "next";
import { Container } from "@/components/shared/section";
import { AssetDetail } from "@/components/assets/asset-detail";
import { DEMO_ASSETS } from "@/lib/mock-data";

export function generateStaticParams() {
  return DEMO_ASSETS.map((a) => ({ symbol: a.symbol }));
}

export async function generateMetadata({
  params,
}: PageProps<"/assets/[symbol]">): Promise<Metadata> {
  const { symbol } = await params;
  return {
    title: `${symbol} — tokenized equity`,
    description: `Price, premium, liquidity, estimated effective cost and Solana on-chain evidence for ${symbol}.`,
  };
}

export default async function AssetPage({ params }: PageProps<"/assets/[symbol]">) {
  const { symbol } = await params;
  return (
    <div className="pt-28 pb-24 sm:pt-32">
      <Container>
        <AssetDetail symbol={symbol} />
      </Container>
    </div>
  );
}
