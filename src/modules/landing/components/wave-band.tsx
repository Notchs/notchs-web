import type { ReactNode } from "react";

import { cn } from "@/shared/lib/cn";

type WaveBandProps = {
  id?: string;
  className?: string;
  children: ReactNode;
};

/** One full wave across the width; it stretches to any screen. */
const WAVE = "M0 80V40C240 0 480 0 720 40S1200 80 1440 40V80Z";

function Wave({ flip }: { flip?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 80"
      preserveAspectRatio="none"
      className={cn(
        "block h-8 w-full fill-background sm:h-14 lg:h-20",
        flip ? "-mt-px rotate-180" : "-mb-px",
      )}
    >
      <path d={WAVE} />
    </svg>
  );
}

/**
 * Full-width band in the opposite tone to the page (Paper in dark theme, Ink
 * in light), with a wave at its top and bottom edges.
 */
export function WaveBand({ id, className, children }: WaveBandProps) {
  return (
    <section
      id={id}
      className="scroll-mt-24 tone-paper text-foreground in-light:tone-ink"
    >
      <Wave />
      <div className="bg-background">
        <div
          className={cn(
            "mx-auto max-w-[1440px] px-gutter py-10 sm:py-16",
            className,
          )}
        >
          {children}
        </div>
      </div>
      <Wave flip />
    </section>
  );
}
