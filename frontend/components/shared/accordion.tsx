import type { ReactNode } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Accordion built on native <details>/<summary> — fully keyboard accessible and
 * works with scripting off. `group` makes items mutually exclusive (HTML `name`).
 */
export function Accordion({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("divide-y divide-line", className)}>{children}</div>;
}

export function AccordionItem({
  summary,
  group,
  defaultOpen = false,
  children,
}: {
  summary: ReactNode;
  group?: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  return (
    <details name={group} open={defaultOpen} className="group py-1">
      <summary
        className={cn(
          "flex cursor-pointer list-none items-center justify-between gap-4 py-4",
          "text-left text-base font-medium text-ink marker:content-none",
          "[&::-webkit-details-marker]:hidden",
        )}
      >
        <span className="text-pretty">{summary}</span>
        <span className="grid size-7 shrink-0 place-items-center rounded-full border border-line text-muted transition-transform duration-200 group-open:rotate-45">
          <Plus className="size-4" aria-hidden />
        </span>
      </summary>
      <div className="pb-5 pr-11 text-pretty leading-relaxed text-muted">{children}</div>
    </details>
  );
}
