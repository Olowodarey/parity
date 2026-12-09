import type { Metadata } from "next";
import { Container } from "@/components/shared/section";
import { TrueCostCalculator } from "@/components/true-cost/true-cost-calculator";

export const metadata: Metadata = {
  title: "True cost",
  description:
    "What a tokenized stock actually costs to buy at your size, after price impact and fees, versus the real share.",
};

export default function TrueCostPage() {
  return (
    <div className="pt-28 pb-24 sm:pt-32">
      <Container>
        <TrueCostCalculator />
      </Container>
    </div>
  );
}
