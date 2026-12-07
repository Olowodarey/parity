import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";

type CardProps = ComponentPropsWithoutRef<"div"> & {
  /** adds a hover lift for interactive cards */
  interactive?: boolean;
};

/**
 * The one surface primitive. Inner groupings use borders/dividers — never a
 * second Card nested inside this one (Floor: no card-in-card).
 */
export function Card({ interactive, className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-[var(--radius-card)] border border-line bg-card shadow-[var(--shadow-card)]",
        interactive &&
          "transition-[border-color,background-color,transform] duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:bg-card-raised",
        className,
      )}
      {...props}
    />
  );
}
