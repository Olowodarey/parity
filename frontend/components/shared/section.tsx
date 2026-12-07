import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Reveal } from "./reveal";

/** Capped, centred container. At wide viewports the gutters grow, not the measure. */
export function Container({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div className={cn("mx-auto w-full max-w-[1200px] px-6", className)} {...props} />;
}

type SectionProps = ComponentPropsWithoutRef<"section"> & {
  /** panel adds the secondary background band */
  tone?: "base" | "panel";
};

export function Section({ tone = "base", className, children, ...props }: SectionProps) {
  return (
    <section
      className={cn(
        "py-20 sm:py-28",
        tone === "panel" && "border-y border-line bg-panel",
        className,
      )}
      {...props}
    >
      <Container>{children}</Container>
    </section>
  );
}

/**
 * Section intro. The small line above the heading is the body face, a step
 * smaller, sentence case, untracked — never a tracked-caps eyebrow (Floor 9).
 */
export function SectionIntro({
  label,
  title,
  lead,
  align = "left",
  className,
}: {
  label?: string;
  title: ReactNode;
  lead?: ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <Reveal
      className={cn(
        "max-w-2xl",
        align === "center" && "mx-auto text-center",
        className,
      )}
    >
      {label ? <p className="mb-3 text-sm text-accent">{label}</p> : null}
      <h2 className="text-balance text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
        {title}
      </h2>
      {lead ? (
        <p className="mt-4 text-pretty text-lg leading-relaxed text-muted">{lead}</p>
      ) : null}
    </Reveal>
  );
}
