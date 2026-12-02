import type { ComponentProps } from "react";

/*
 * Path data copied unchanged from the Brand Kit verified check
 * (public/brand/notchs-verified-check.svg). Do not edit by hand. The viewBox
 * crops the kit file to the badge itself, leaving out its Ink tile, so the
 * badge takes the text colour of wherever it sits.
 */
const VIEW_BOX = "102.4 102.4 819.2 819.2";
const CHECK =
  "M102.39999999999998,512.0 a409.6,409.6 0 1,0 819.2,0 a409.6,409.6 0 1,0 -819.2,0 Z M307.2,512.0 L450.56,655.36 L737.28,348.16 L819.2,430.08 L450.56,798.72 L225.28,593.92 Z";

/** The Brand Kit verified check. Shown wherever "verified" is. */
export function VerifiedIcon(props: ComponentProps<"svg">) {
  return (
    <svg viewBox={VIEW_BOX} aria-hidden="true" {...props}>
      <path d={CHECK} fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}
