import { useId, type ReactNode } from "react";

import { cn } from "@/shared/lib/cn";

/** The mark's block: the N's outline with its notches filled in. */
const LOGO_OUTLINE =
  "M0 4A4 4 0 0 1 4 0H20A4 4 0 0 1 24 4V20A4 4 0 0 1 20 24H4A4 4 0 0 1 0 20Z";
const TALLY_CUTS = [4.2, 9, 13.8, 18.6];

/**
 * The carved tally: a knife cuts four tally marks and a strike into the
 * block, the cuts heal, then the two notches slide in and it becomes the N.
 * Every cut is a hole in a mask, so whatever is behind shows through. The
 * block takes `--logo-mark`: Volt on Ink, Ink on Paper. Styles and keyframes
 * live in globals.css (`carved-loader-*`); without animation it rests as the
 * finished N.
 */
function CarvedMark({ className }: { className: string }) {
  const maskId = useId();
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn("block overflow-visible", className)}
    >
      <defs>
        <mask
          id={maskId}
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="24"
          height="24"
        >
          <rect width="24" height="24" fill="white" />
          {TALLY_CUTS.map((x, index) => (
            <rect
              key={x}
              x={x}
              y="4"
              width="1.6"
              height="16"
              fill="black"
              className={`carved-loader-tally carved-loader-tally${index + 1}`}
            />
          ))}
          <line
            x1="2"
            y1="17"
            x2="22"
            y2="7"
            pathLength={1}
            stroke="black"
            className="carved-loader-strike"
          />
          <polygon
            points="8.173,-1 18,-1 18,16.02"
            fill="black"
            className="carved-loader-top-notch"
          />
          <polygon
            points="6,7.98 6,25 15.827,25"
            fill="black"
            className="carved-loader-bottom-notch"
          />
        </mask>
      </defs>
      <g className="carved-loader-shake">
        <path
          d={LOGO_OUTLINE}
          mask={`url(#${maskId})`}
          className="carved-loader-block"
        />
      </g>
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
 * - `lg` (160 px): full-page waits.
 * - `sm` (24 px): a section or card that is loading.
 * Both are the carved tally. They stay hidden for the first 300 ms, so fast
 * loads don't flash, and stand still, finished, with reduced motion. For a
 * busy button use `BusyLabel`.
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
        "relative inline-flex animate-loader-appear items-center",
        className,
      )}
    >
      <CarvedMark className={size === "lg" ? "size-40" : "size-6"} />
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
