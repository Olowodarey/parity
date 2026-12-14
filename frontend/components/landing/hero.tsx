"use client";

import { motion, useReducedMotion, type Variants } from "motion/react";
import { ButtonLink } from "@/components/shared/button";
import { DashboardPreview } from "./dashboard-preview";

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};
const rise: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

export function Hero() {
  const reduce = useReducedMotion();
  const animate = reduce
    ? {}
    : { variants: stagger, initial: "hidden" as const, animate: "show" as const };
  const childAnim = reduce ? {} : { variants: rise };

  return (
    <section id="top" className="relative overflow-hidden pt-28 pb-16 sm:pt-32 sm:pb-20">
      {/* Hero lighting — the only place gradients are used, kept subtle. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 right-[-10%] h-[520px] w-[520px] rounded-full blur-3xl"
        style={{ background: "radial-gradient(circle, var(--glow-cyan), transparent 70%)" }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 left-[-10%] h-[420px] w-[420px] rounded-full blur-3xl"
        style={{ background: "radial-gradient(circle, var(--glow-teal), transparent 70%)" }}
      />

      <div className="relative mx-auto grid w-full max-w-[1200px] grid-cols-1 items-center gap-12 px-6 lg:grid-cols-[1fr_1.05fr]">
        <motion.div {...animate} className="max-w-xl">
          <motion.p
            {...childAnim}
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-card px-3 py-1.5 text-xs text-muted"
          >
            Tokenized real-world assets · Solana
          </motion.p>

          <motion.h1
            {...childAnim}
            className="text-balance text-4xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-5xl"
          >
            Trade the long tail of tokenized assets — at their true price.
          </motion.h1>

          <motion.p
            {...childAnim}
            className="mt-5 max-w-md text-pretty text-lg leading-relaxed text-muted"
          >
            800+ tokenized stocks, ETFs and commodities on Solana. See the real cost to
            trade at your size, where each one is cheapest across chains, and buy in one
            click — non-custodial.
          </motion.p>

          <motion.div {...childAnim} className="mt-8 flex flex-wrap items-center gap-3">
            <ButtonLink href="/markets" variant="primary" size="lg">
              Explore markets
            </ButtonLink>
            <ButtonLink href="/arbitrage" variant="secondary" size="lg">
              See live mispricings
            </ButtonLink>
          </motion.div>

          <motion.p
            {...childAnim}
            className="mt-6 inline-flex items-center gap-2 rounded-full border border-line bg-card px-3 py-1.5 text-xs text-muted"
          >
            <span className="size-1.5 rounded-full bg-accent" aria-hidden />
            Powered by the CoinGecko API
          </motion.p>
        </motion.div>

        <div className="w-full">
          <DashboardPreview />
        </div>
      </div>
    </section>
  );
}
