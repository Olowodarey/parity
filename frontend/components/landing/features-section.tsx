import {
  ArrowRight,
  Calculator,
  GitCompareArrows,
  LineChart,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { Section, SectionIntro } from "@/components/shared/section";
import { Card } from "@/components/shared/card";
import { Badge } from "@/components/shared/badge";
import { Reveal } from "@/components/shared/reveal";

type Capability = {
  icon: LucideIcon;
  tone: string;
  title: string;
  description: string;
  shows: string[];
  note?: string;
  link?: { label: string; href: string };
};

const CAPABILITIES: Capability[] = [
  {
    icon: LineChart,
    tone: "text-accent",
    title: "Market intelligence",
    description:
      "Understand how tokenized equities trade relative to their underlying equity references.",
    shows: ["Price", "Premium / discount", "Liquidity", "Volume", "Market status", "Historical movement"],
  },
  {
    icon: Calculator,
    tone: "text-teal",
    title: "Effective cost simulator",
    description:
      "A headline price rarely equals the estimated cost at a given transaction size. See how size changes it.",
    shows: ["Headline premium", "Price impact", "Fees", "Average execution price", "Effective premium"],
    note: "A simulation for illustration — not a guaranteed execution quote.",
    link: { label: "Try the simulator", href: "#demo" },
  },
  {
    icon: GitCompareArrows,
    tone: "text-accent",
    title: "Cross-issuer comparison",
    description:
      "Compare different supported tokenized representations of the same underlying company.",
    shows: ["Issuer", "Blockchain", "Token address", "Market price", "Liquidity", "Premium", "Estimated cost", "Redemption info"],
  },
  {
    icon: ShieldCheck,
    tone: "text-teal",
    title: "Corporate action & asset integrity",
    description:
      "Examine relevant issuer-published information against Solana token metadata, with a clear reconciliation result.",
    shows: ["Token-2022 metadata", "Scaled UI multiplier", "Issuer multiplier", "Corporate-action events", "Reconciliation status", "Timestamped evidence"],
    note: "Metadata checks do not establish legal ownership or full asset backing.",
    link: { label: "See reconciliation", href: "#corporate-actions" },
  },
];

export function FeaturesSection() {
  return (
    <Section id="platform">
      <SectionIntro
        label="The Parity solution"
        title="One place to understand the complete picture."
        lead="Four capabilities turn a raw market price into something you can actually reason about."
      />

      <div className="mt-14 grid gap-5 lg:grid-cols-2">
        {CAPABILITIES.map((cap, i) => {
          const Icon = cap.icon;
          return (
            <Reveal key={cap.title} delay={(i % 2) * 80}>
              <Card className="flex h-full flex-col p-7">
                <div className="flex items-center gap-3">
                  <span className={`grid size-10 place-items-center rounded-lg border border-line bg-panel ${cap.tone}`}>
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <h3 className="text-lg font-semibold text-ink">{cap.title}</h3>
                </div>

                <p className="mt-4 text-pretty leading-relaxed text-muted">{cap.description}</p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {cap.shows.map((s) => (
                    <Badge key={s} tone="neutral">
                      {s}
                    </Badge>
                  ))}
                </div>

                <div className="mt-auto">
                  {cap.note ? <p className="mt-5 text-sm text-faint">{cap.note}</p> : null}
                  {cap.link ? (
                    <a
                      href={cap.link.href}
                      className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent transition-colors hover:text-ink"
                    >
                      {cap.link.label}
                      <ArrowRight className="size-4" aria-hidden />
                    </a>
                  ) : null}
                </div>
              </Card>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
