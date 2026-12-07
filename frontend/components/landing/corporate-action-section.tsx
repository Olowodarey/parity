import { ArrowRight, Check } from "lucide-react";
import { Section, SectionIntro } from "@/components/shared/section";
import { Card } from "@/components/shared/card";
import { Badge, DemoBadge } from "@/components/shared/badge";
import { ButtonLink } from "@/components/shared/button";
import { Reveal } from "@/components/shared/reveal";
import { cn } from "@/lib/cn";
import { DEMO_CORPORATE_ACTION, DEMO_SOLANA_ASSET } from "@/lib/mock-data";
import type { ReconciliationStatus } from "@/lib/types";

const STATUS: Record<ReconciliationStatus, { label: string; tone: "pos" | "warn" | "neutral" }> = {
  consistent: { label: "Consistent", tone: "pos" },
  attention: { label: "Attention needed", tone: "warn" },
  unavailable: { label: "Unavailable", tone: "neutral" },
};

export function CorporateActionSection() {
  const ca = DEMO_CORPORATE_ACTION;
  const sol = DEMO_SOLANA_ASSET;
  const status = STATUS[ca.status];

  return (
    <Section id="corporate-actions" tone="panel">
      <SectionIntro
        label="Corporate action intelligence"
        title="Track what changes beneath the token."
        lead="Token multipliers and issuer corporate actions can change how a token balance is displayed and interpreted. Parity compares the issuer-published value with the on-chain Token-2022 value."
      />

      <div className="mt-14 grid gap-5 lg:grid-cols-2">
        {/* Reconciliation comparison */}
        <Reveal>
          <Card className="h-full p-7">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-mono text-base font-semibold text-ink">{ca.symbol}</span>
                <span className="text-sm text-faint">multiplier reconciliation</span>
              </div>
              <DemoBadge />
            </div>

            <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-4">
              <div className="rounded-xl border border-line bg-card p-4 text-center">
                <div className="text-xs text-faint">Issuer-published</div>
                <div className="nums mt-2 text-xl font-semibold text-ink">{ca.issuerMultiplier}</div>
              </div>
              <div
                className={cn(
                  "grid size-9 place-items-center rounded-full border text-lg font-semibold",
                  ca.status === "consistent"
                    ? "border-pos/40 bg-pos/10 text-pos"
                    : "border-warn/40 bg-warn/10 text-warn",
                )}
                aria-hidden
              >
                =
              </div>
              <div className="rounded-xl border border-line bg-card p-4 text-center">
                <div className="text-xs text-faint">On-chain (Token-2022)</div>
                <div className="nums mt-2 text-xl font-semibold text-ink">{ca.onchainMultiplier}</div>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between rounded-lg border border-line bg-panel/60 px-4 py-3">
              <span className="text-sm text-muted">Reconciliation</span>
              <Badge tone={status.tone}>{status.label}</Badge>
            </div>

            <div className="mt-5">
              <p className="text-sm text-muted">Scaled UI amount uses Token-2022 extensions:</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {sol.extensions.map((e) => (
                  <Badge key={e} tone="neutral">
                    {e}
                  </Badge>
                ))}
              </div>
            </div>
          </Card>
        </Reveal>

        {/* Event timeline */}
        <Reveal delay={80}>
          <Card className="h-full p-7">
            <h3 className="text-lg font-semibold text-ink">Reconciliation timeline</h3>
            <ol className="mt-6">
              {ca.events.map((ev, i) => {
                const last = i === ca.events.length - 1;
                return (
                  <li key={ev.label} className="relative grid grid-cols-[auto_1fr] gap-4 pb-6 last:pb-0">
                    {!last && <span aria-hidden className="absolute left-[11px] top-6 h-full w-px bg-line" />}
                    <span
                      className={cn(
                        "relative z-10 grid size-6 place-items-center rounded-full border",
                        ev.state === "active"
                          ? "border-accent bg-accent/15 text-accent"
                          : ev.state === "done"
                            ? "border-pos/40 bg-pos/10 text-pos"
                            : "border-line bg-card text-faint",
                      )}
                    >
                      {ev.state === "pending" ? (
                        <span className="size-1.5 rounded-full bg-faint" />
                      ) : (
                        <Check className="size-3.5" aria-hidden />
                      )}
                    </span>
                    <div className="pt-0.5">
                      <div className="text-sm font-medium text-ink">{ev.label}</div>
                      <div className="nums mt-0.5 text-xs text-faint">{ev.at}</div>
                    </div>
                  </li>
                );
              })}
            </ol>

            <p className="mt-2 text-sm text-faint">
              Metadata consistency does not establish legal ownership or full asset backing.
            </p>
            <ButtonLink href="#methodology" variant="secondary" className="mt-6">
              Explore the methodology
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          </Card>
        </Reveal>
      </div>
    </Section>
  );
}
