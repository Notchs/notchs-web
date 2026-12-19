import type { ReactNode } from "react";

import { cn } from "@/shared/lib/cn";

/**
 * The finished N on its own: a solid block with two notches cut in. The
 * notches are drawn in the page's background colour and reach 1 unit past the
 * block, so no thin line of the block shows along its edge.
 */
function CutInMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-24 overflow-visible"
    >
      <rect
        width="24"
        height="24"
        rx="4"
        className="origin-center animate-loader-block fill-(--logo-mark) [transform-box:fill-box]"
      />
      <polygon
        points="8.173,-1 18,-1 18,16.02"
        className="origin-top animate-loader-notch-top fill-background [transform-box:fill-box]"
      />
      <polygon
        points="6,7.98 6,25 15.827,25"
        className="origin-bottom animate-loader-notch-bottom fill-background [transform-box:fill-box]"
      />
    </svg>
  );
}

const TALLY_BARS = [184.32, 373.65, 562.97, 752.3];

/**
 * Four bars and a strike, with the Brand Kit's geometry
 * (public/brand/notchs-tally-five.svg). Takes the surrounding text colour.
 */
function TallyMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="170 238 684 548"
      aria-hidden="true"
      fill="currentColor"
      className={cn("h-4 w-5 flex-none animate-loader-appear", className)}
    >
      {TALLY_BARS.map((x, index) => (
        <rect
          key={x}
          x={x}
          y="238.93"
          width="87.38"
          height="546.13"
          className="animate-loader-tally"
          style={{ animationDelay: `${index * 0.15}s` }}
        />
      ))}
      <rect
        x="145"
        y="462.85"
        width="734"
        height="98.3"
        rx="49.15"
        transform="rotate(-30 512 512)"
        className="animate-loader-tally"
        style={{ animationDelay: "0.65s" }}
      />
    </svg>
  );
}

/**
 * The brand loader. Screen readers hear `label`.
 * - `lg`, the Cut-in N: full-page waits. Two notches are cut into a block and
 *   it becomes the logo.
 * - `sm`, the Tally: a section or card that is loading.
 * Both stay hidden for the first 300 ms, so fast loads don't flash, and stand
 * still, finished, with reduced motion. For a busy button use `BusyLabel`.
 */
export function NotchLoader({
  size = "lg",
  label = "Loading",
  className,
}: {
  size?: "lg" | "sm";
  label?: string;
  className?: string;
}) {
  return (
    <span
      role="status"
      className={cn(
        "relative inline-flex items-center text-(--logo-mark)",
        size === "lg" ? "animate-loader-appear" : "h-6",
        className,
      )}
    >
      {size === "lg" ? <CutInMark /> : <TallyMark />}
      <span className="sr-only">{label}</span>
    </span>
  );
}

/** A busy button's text with the Tally in front, in the button's own colour. */
export function BusyLabel({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2">
      <TallyMark className="h-3.5 w-[1.09rem]" />
      {children}
    </span>
  );
}
