import { Container } from "@/components/shared/section";
import { ButtonLink } from "@/components/shared/button";
import { Reveal } from "@/components/shared/reveal";

export function FinalCta() {
  return (
    <section className="py-20 sm:py-28">
      <Container>
        <Reveal>
          <div className="relative overflow-hidden rounded-[var(--radius-panel)] border border-line-strong bg-card px-6 py-16 text-center sm:px-16">
            <div
              aria-hidden
              className="pointer-events-none absolute -top-24 left-1/2 h-[360px] w-[560px] -translate-x-1/2 blur-3xl"
              style={{ background: "radial-gradient(ellipse, var(--glow-cyan), transparent 70%)" }}
            />
            <div className="relative">
              <h2 className="text-balance text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                Understand the market beyond the price.
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-pretty text-lg leading-relaxed text-muted">
                Explore tokenized equities with market context, estimated transaction costs and
                transparent on-chain evidence.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <ButtonLink href="/markets" variant="primary" size="lg">
                  Explore Parity
                </ButtonLink>
                <ButtonLink href="#methodology" variant="secondary" size="lg">
                  View methodology
                </ButtonLink>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
