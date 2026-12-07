import { ArrowRight } from "lucide-react";
import { Section, SectionIntro } from "@/components/shared/section";
import { Card } from "@/components/shared/card";
import { Reveal } from "@/components/shared/reveal";

const CARDS: { term: string; plain: string }[] = [
  {
    term: "What are tokenized equities?",
    plain:
      "Tokens on a blockchain that are meant to track the price of a real company's stock, so you can hold and move them on-chain.",
  },
  {
    term: "What is a premium or discount?",
    plain:
      "When the token trades above its reference stock price it's at a premium; below it, a discount. It's the gap between the two.",
  },
  {
    term: "Why does liquidity matter?",
    plain:
      "Liquidity is how much is available to trade. With less of it, your own trade moves the price more, so the cost can differ from the headline.",
  },
  {
    term: "What is a token multiplier?",
    plain:
      "A factor that adjusts how a token balance maps to the underlying share, often after corporate actions like splits. It keeps the comparison fair.",
  },
];

export function EducationSection() {
  return (
    <Section id="learn" tone="panel">
      <SectionIntro
        label="For beginners"
        title="New to tokenized equities? Start here."
        lead="Four ideas, in plain English, that explain most of what Parity shows."
      />

      <div className="mt-14 grid gap-5 sm:grid-cols-2">
        {CARDS.map((c, i) => (
          <Reveal key={c.term} delay={(i % 2) * 80}>
            <Card interactive className="flex h-full flex-col p-6">
              <h3 className="text-base font-semibold text-ink">{c.term}</h3>
              <p className="mt-2 text-pretty leading-relaxed text-muted">{c.plain}</p>
              <a
                href="#methodology"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent transition-colors hover:text-ink"
              >
                Learn more
                <ArrowRight className="size-4" aria-hidden />
              </a>
            </Card>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
