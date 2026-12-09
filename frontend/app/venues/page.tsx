import type { Metadata } from "next";
import { Container } from "@/components/shared/section";
import { VenuesView } from "@/components/venues/venues-view";

export const metadata: Metadata = {
  title: "Across chains",
  description:
    "The same tokenized stock priced across every chain it trades on — which venue is cheapest and deepest to buy, from CoinGecko.",
};

export default function VenuesPage() {
  return (
    <div className="pt-28 pb-24 sm:pt-32">
      <Container>
        <VenuesView />
      </Container>
    </div>
  );
}
