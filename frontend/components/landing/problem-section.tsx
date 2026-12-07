import { Boxes, Droplets, TrendingDown } from "lucide-react";
import { Section, SectionIntro } from "@/components/shared/section";
import { Card } from "@/components/shared/card";
import { Reveal } from "@/components/shared/reveal";
import { Sparkline } from "@/components/charts/sparkline";

function Demo({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-5 rounded-lg border border-line bg-panel/60 p-3 text-sm">{children}</div>
  );
}

export function ProblemSection() {
  return (
    <Section tone="panel">
      <SectionIntro
        label="The problem"
        title="A displayed price doesn't tell the whole story."
        lead="A single number hides most of what decides the real cost of a tokenized equity. Three gaps come up again and again."
      />

      <div className="mt-14 grid gap-5 lg:grid-cols-3">
        <Reveal delay={0}>
          <Card className="h-full p-6">
            <span className="grid size-10 place-items-center rounded-lg border border-line bg-panel text-neg">
              <TrendingDown className="size-5" aria-hidden />
            </span>
            <h3 className="mt-4 text-lg font-semibold text-ink">The premium problem</h3>
            <p className="mt-2 text-pretty leading-relaxed text-muted">
              A token can look cheaper than its underlying equity reference. That headline
              difference can be misleading on its own.
            </p>
            <Demo>
              <div className="flex items-center justify-between">
                <span className="font-mono text-ink">TSLAx</span>
                <span className="nums text-ink">$419.64</span>
              </div>
              <div className="mt-1 flex items-center justify-between text-faint">
                <span>reference</span>
                <span className="nums">$426.10</span>
              </div>
              <div className="mt-2 border-t border-line pt-2 text-neg">
                −1.5% — but is that the cost to transact?
              </div>
            </Demo>
          </Card>
        </Reveal>

        <Reveal delay={80}>
          <Card className="h-full p-6">
            <span className="grid size-10 place-items-center rounded-lg border border-line bg-panel text-accent">
              <Droplets className="size-5" aria-hidden />
            </span>
            <h3 className="mt-4 text-lg font-semibold text-ink">The liquidity problem</h3>
            <p className="mt-2 text-pretty leading-relaxed text-muted">
              The price shown for a small trade may not hold for a larger one. Depth moves the
              price you actually get.
            </p>
            <Demo>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-faint">$100 trade</span>
                  <span className="nums text-pos">≈ 0.1% impact</span>
                </div>
                <div className="h-1.5 w-[12%] rounded-full bg-pos/70" />
                <div className="flex items-center justify-between">
                  <span className="text-faint">$5,000 trade</span>
                  <span className="nums text-warn">≈ 1.6% impact</span>
                </div>
                <div className="h-1.5 w-[64%] rounded-full bg-warn/70" />
              </div>
            </Demo>
          </Card>
        </Reveal>

        <Reveal delay={160}>
          <Card className="h-full p-6">
            <span className="grid size-10 place-items-center rounded-lg border border-line bg-panel text-teal">
              <Boxes className="size-5" aria-hidden />
            </span>
            <h3 className="mt-4 text-lg font-semibold text-ink">The information problem</h3>
            <p className="mt-2 text-pretty leading-relaxed text-muted">
              Different issuers, token multipliers, corporate actions and on-chain metadata make
              tokenized equities hard to compare like-for-like.
            </p>
            <Demo>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-ink">AAPLx</span>
                <Sparkline values={[1, 1, 1, 1, 1, 1]} tone="teal" width={60} height={18} animate={false} />
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-faint">
                <span>issuer ×1.000000</span>
                <span className="text-right text-pos">on-chain ×1.000000</span>
                <span>Token-2022</span>
                <span className="text-right">Scaled UI amount</span>
              </div>
            </Demo>
          </Card>
        </Reveal>
      </div>
    </Section>
  );
}
