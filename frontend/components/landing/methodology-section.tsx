import { AlertTriangle, ArrowRight } from "lucide-react";
import { Section, SectionIntro } from "@/components/shared/section";
import { Card } from "@/components/shared/card";
import { Accordion, AccordionItem } from "@/components/shared/accordion";
import { ButtonLink } from "@/components/shared/button";
import { Reveal } from "@/components/shared/reveal";
import { METHODOLOGY_ENTRIES as ENTRIES, METHODOLOGY_LIMITS as LIMITS } from "@/lib/content/methodology";

export function MethodologySection() {
  return (
    <Section id="methodology">
      <SectionIntro
        label="Transparency & methodology"
        title="Every number should have an explanation."
        lead="What each figure means, where it comes from, and where it stops — stated plainly."
      />

      <div className="mt-14 grid gap-5 lg:grid-cols-[1fr_1.25fr]">
        <Reveal>
          <Card className="flex h-full flex-col p-7">
            <div className="flex items-center gap-2 text-warn">
              <AlertTriangle className="size-5" aria-hidden />
              <h3 className="text-base font-semibold text-ink">What the numbers do not mean</h3>
            </div>
            <ul className="mt-5 space-y-3">
              {LIMITS.map((l) => (
                <li key={l} className="flex gap-3 text-sm leading-relaxed text-muted">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-warn/70" aria-hidden />
                  {l}
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-6">
              <ButtonLink href="/methodology" variant="secondary">
                Read the full methodology
                <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
            </div>
          </Card>
        </Reveal>

        <Reveal delay={80}>
          <Card className="p-4 sm:p-6">
            <Accordion>
              {ENTRIES.map((e, i) => (
                <AccordionItem key={e.q} summary={e.q} group="methodology" defaultOpen={i === 0}>
                  {e.a}
                </AccordionItem>
              ))}
            </Accordion>
          </Card>
        </Reveal>
      </div>
    </Section>
  );
}
