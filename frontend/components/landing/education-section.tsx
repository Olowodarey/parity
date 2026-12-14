import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Section, SectionIntro } from "@/components/shared/section";
import { ButtonLink } from "@/components/shared/button";
import { Reveal } from "@/components/shared/reveal";

const CARDS: { term: string; plain: string; href: string }[] = [
  {
    term: "What are tokenized equities?",
    plain:
      "Tokens on a blockchain that are meant to track the price of a real company's stock, so you can hold and move them on-chain.",
    href: "/learn#tokenized-equities",
  },
  {
    term: "What is cross-chain parity?",
    plain:
      "The same token trades on several chains at once. Parity shows how far the Solana price sits from the cheapest other chain.",
    href: "/learn#cross-chain-parity",
  },
  {
    term: "Why does liquidity matter?",
    plain:
      "Liquidity is how much is available to trade. With less of it, your own trade moves the price more, so the cost can differ from the headline.",
    href: "/learn#liquidity",
  },
  {
    term: "What is a token multiplier?",
    plain:
      "A factor that adjusts how a token balance maps to the underlying share, often after corporate actions like splits. It keeps the comparison fair.",
    href: "/learn#multiplier",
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
            <Link
              href={c.href}
              className="group flex h-full flex-col rounded-[var(--radius-card)] border border-line bg-card p-6 transition-colors hover:border-line-strong hover:bg-card-raised"
            >
              <h3 className="text-base font-semibold text-ink">{c.term}</h3>
              <p className="mt-2 text-pretty leading-relaxed text-muted">{c.plain}</p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent transition-colors group-hover:text-ink">
                Read the explanation
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </span>
            </Link>
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-10">
        <ButtonLink href="/learn" variant="secondary" size="lg">
          Open the full guide
        </ButtonLink>
      </Reveal>
    </Section>
  );
}
