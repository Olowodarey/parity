import { Building2, Coins, Layers, Orbit, type LucideIcon } from "lucide-react";
import { Section, SectionIntro } from "@/components/shared/section";
import { Card } from "@/components/shared/card";
import { Reveal } from "@/components/shared/reveal";

type Source = {
  icon: LucideIcon;
  name: string;
  role: string;
};

const SOURCES: Source[] = [
  {
    icon: Coins,
    name: "CoinGecko",
    role: "Market discovery, on-chain pricing, liquidity and historical information.",
  },
  {
    icon: Orbit,
    name: "Solana",
    role: "Token metadata and blockchain-level inspection over RPC.",
  },
  {
    icon: Layers,
    name: "Token-2022",
    role: "Relevant token extensions, including scaled UI amounts.",
  },
  {
    icon: Building2,
    name: "Issuer sources",
    role: "Published asset metadata, multiplier and corporate-action information.",
  },
];

export function DataSources() {
  return (
    <Section id="data-sources">
      <SectionIntro
        label="Data infrastructure"
        title="Built on market data. Grounded in Solana."
        lead="Parity reads from established sources and keeps the boundary between them and its own calculations explicit."
      />

      <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {SOURCES.map((s, i) => {
          const Icon = s.icon;
          return (
            <Reveal key={s.name} delay={(i % 4) * 70}>
              <Card className="flex h-full flex-col p-6">
                <span className="grid size-11 place-items-center rounded-lg border border-line bg-panel text-accent">
                  <Icon className="size-5" aria-hidden />
                </span>
                <h3 className="mt-4 text-base font-semibold text-ink">{s.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{s.role}</p>
              </Card>
            </Reveal>
          );
        })}
      </div>

      <p className="mt-6 text-sm text-faint">
        Parity is not affiliated with, or endorsed by, CoinGecko, Solana or any issuer named here.
      </p>
    </Section>
  );
}
