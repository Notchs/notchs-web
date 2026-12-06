import type { ReactNode } from "react";

import { cn } from "@/shared/lib/cn";

type SectionProps = {
  id?: string;
  className?: string;
  children: ReactNode;
};

/**
 * Page-width section for the marketing pages; `scroll-mt` keeps headings
 * clear of the floating header when a link jumps to the section.
 */
export function Section({ id, className, children }: SectionProps) {
  return (
    <section
      id={id}
      className={cn(
        "mx-auto max-w-[1440px] scroll-mt-24 px-gutter py-12 sm:py-24",
        className,
      )}
    >
      {children}
    </section>
  );
}
