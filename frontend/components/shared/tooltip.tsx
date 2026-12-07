"use client";

import { useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Plain-language definition tooltip for beginners. The trigger is a real button
 * (keyboard focusable); the bubble is role="tooltip" and wired via
 * aria-describedby. Shows on hover and focus, dismisses on blur/leave/Escape.
 */
export function Tooltip({
  children,
  content,
  className,
}: {
  children: ReactNode;
  content: ReactNode;
  className?: string;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);

  return (
    <span className={cn("relative inline-block", className)}>
      <button
        type="button"
        aria-describedby={open ? id : undefined}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
        className="cursor-help rounded-sm underline decoration-dotted decoration-muted/70 underline-offset-4 outline-none"
      >
        {children}
      </button>
      <span
        role="tooltip"
        id={id}
        className={cn(
          "pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 w-60 -translate-x-1/2 rounded-lg border border-line-strong bg-card-raised px-3 py-2 text-left text-xs leading-relaxed text-muted shadow-[var(--shadow-card)]",
          "transition-opacity duration-150",
          open ? "opacity-100" : "opacity-0",
        )}
        aria-hidden={!open}
      >
        {content}
      </span>
    </span>
  );
}
