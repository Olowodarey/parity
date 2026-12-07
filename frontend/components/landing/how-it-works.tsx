import { Lightbulb, Search, ShieldCheck, Sigma, type LucideIcon } from "lucide-react";
import { Section, SectionIntro } from "@/components/shared/section";
import { Card } from "@/components/shared/card";
import { Badge } from "@/components/shared/badge";
import { Reveal } from "@/components/shared/reveal";

type Step = {
  n: string;
  icon: LucideIcon;
  title: string;
  description: string;
  source: { label: string; external: boolean };
};

const STEPS: Step[] = [
  {
    n: "01",
    icon: Search,
    title: "Discover",
    description: "CoinGecko helps identify supported tokenized assets and their Solana market pools.",
    source: { label: "CoinGecko", external: true },
  },
  {
    n: "02",
    icon: Sigma,
    title: "Analyse",
    description: "Parity normalizes prices, calculates premiums and examines pool liquidity.",
    source: { label: "Parity", external: false },
  },
  {
    n: "03",
    icon: ShieldCheck,
    title: "Verify",
    description: "Solana RPC and issuer sources supply metadata used for corporate-action reconciliation.",
    source: { label: "Solana RPC + issuer", external: true },
  },
  {
    n: "04",
    icon: Lightbulb,
    title: "Explain",
    description: "Parity turns the available evidence into understandable, sourced market insights.",
    source: { label: "Parity", external: false },
  },
];

export function HowItWorks() {
  return (
    <Section id="how-it-works">
      <SectionIntro
        label="How Parity works"
        title="From raw market data to useful intelligence."
        lead="Four steps, with a clear line between the data Parity reads and the work Parity does."
      />

      <div className="relative mt-14">
        {/* connector line behind the steps on wide screens */}
        <div
          aria-hidden
          className="absolute left-0 right-0 top-10 hidden h-px bg-line lg:block"
        />
        <ol className="grid gap-5 lg:grid-cols-4">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <Reveal as="li" key={step.n} delay={i * 80}>
                <Card className="relative h-full p-6">
                  <div className="flex items-center justify-between">
                    <span className="grid size-10 place-items-center rounded-lg border border-line bg-panel text-accent">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <span className="nums font-mono text-sm text-faint">{step.n}</span>
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-ink">{step.title}</h3>
                  <p className="mt-2 text-pretty text-sm leading-relaxed text-muted">
                    {step.description}
                  </p>
                  <div className="mt-4">
                    <Badge tone={step.source.external ? "accent" : "teal"}>{step.source.label}</Badge>
                  </div>
                </Card>
              </Reveal>
            );
          })}
        </ol>

        <p className="mt-6 text-sm text-faint">
          Cyan marks an external data source; teal marks Parity&rsquo;s own calculation.
        </p>
      </div>
    </Section>
  );
}
