import type { Metadata } from "next";
import { Container } from "@/components/shared/section";
import { CompareView } from "@/components/markets/compare-view";

export const metadata: Metadata = {
  title: "Compare",
  description:
    "Compare tokenized equities side by side — price vs reference, premium, liquidity and estimated cost at a chosen transaction size.",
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
