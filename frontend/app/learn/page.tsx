import type { Metadata } from "next";
import { LearnView } from "@/components/learn/learn-view";

export const metadata: Metadata = {
  title: "Understand Parity",
  description:
    "Plain-English explanations of tokenized equities, cross-chain parity, liquidity and true cost, token multipliers and non-custodial buying.",
};

export default function LearnPage() {
  return (
    <div className="pt-28 pb-24 sm:pt-32">
      <LearnView />
    </div>
  );
}
