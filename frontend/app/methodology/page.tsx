import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, ArrowLeft } from "lucide-react";
import { Container } from "@/components/shared/section";
import { Card } from "@/components/shared/card";
import { Accordion, AccordionItem } from "@/components/shared/accordion";
import { METHODOLOGY_ENTRIES, METHODOLOGY_LIMITS } from "@/lib/content/methodology";

export const metadata: Metadata = {
  title: "Methodology",
  description:
    "How Parity sources token and reference prices, calculates premiums and estimated costs, applies token multipliers, and where each number stops.",
};

export default function MethodologyPage() {
  return (
    <div className="pt-28 pb-24 sm:pt-32">
      <Container className="max-w-3xl">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Back to overview
        </Link>

        <h1 className="mt-6 text-balance text-4xl font-semibold tracking-tight text-ink">
          Methodology
        </h1>
        <p className="mt-4 text-pretty text-lg leading-relaxed text-muted">
          Parity turns market data into intelligence, and every figure should have an explanation.
          This page documents where each number comes from and where it stops. It expands as live
          backend integrations are connected.
        </p>

        <Card className="mt-10 p-6 sm:p-8">
          <Accordion>
            {METHODOLOGY_ENTRIES.map((e, i) => (
              <AccordionItem key={e.q} summary={e.q} group="methodology-page" defaultOpen={i === 0}>
                {e.a}
              </AccordionItem>
            ))}
          </Accordion>
        </Card>

        <Card className="mt-6 p-6 sm:p-8">
          <div className="flex items-center gap-2 text-warn">
            <AlertTriangle className="size-5" aria-hidden />
            <h2 className="text-lg font-semibold text-ink">What the numbers do not mean</h2>
          </div>
          <ul className="mt-5 space-y-3">
            {METHODOLOGY_LIMITS.map((l) => (
              <li key={l} className="flex gap-3 leading-relaxed text-muted">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-warn/70" aria-hidden />
                {l}
              </li>
            ))}
          </ul>
        </Card>

        <p className="mt-8 text-sm leading-relaxed text-faint">
          Parity is an informational market intelligence platform. It does not execute trades or
          provide investment, legal or tax advice. Market data and transaction-cost simulations may
          be delayed, incomplete or inaccurate.
        </p>
      </Container>
    </div>
  );
}
