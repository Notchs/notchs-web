import type { ReactNode } from "react";

import { cn } from "@/shared/lib/cn";

import { content } from "../../content";
import { CityMapArt } from "../discover/city-map-art";

const pinStyles =
  "absolute -translate-x-1/2 -translate-y-full rounded-[7px] bg-card px-[7px] py-1 text-[11px] font-semibold whitespace-nowrap shadow-[0_4px_12px_-4px_rgb(15_15_20/0.35)]";

/** Where the other places' pins sit, in percent. */
const NEIGHBOUR_SPOTS = [
  { left: "22%", top: "14%" },
  { left: "78%", top: "24%" },
  { left: "24%", top: "30%" },
];

/** A picture of the customer's map: the venue's pin, and its open tile. */
export function MapPreview({
  venue,
  neighbours = [],
  greyed = false,
  children,
}: {
  venue: string;
  neighbours?: string[];
  /** Notchs is off here. */
  greyed?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="relative flex h-130 flex-col justify-end overflow-hidden rounded-[10px] border border-line p-3.5 sm:p-4">
      <CityMapArt />
      {neighbours.slice(0, NEIGHBOUR_SPOTS.length).map((name, index) => (
        <span key={name} className={pinStyles} style={NEIGHBOUR_SPOTS[index]}>
          {name}
        </span>
      ))}
      <span
        className={cn(
          pinStyles,
          "top-[24%] left-1/2",
          greyed ? "bg-[#d9d7d0] text-muted" : "bg-ink text-volt",
        )}
      >
        {venue}
      </span>
      <article
        aria-label={content.overview.off.mapLabel}
        className="relative overflow-hidden rounded-[10px] bg-card shadow-[0_14px_34px_-12px_rgb(15_15_20/0.45)]"
      >
        {children}
      </article>
    </div>
  );
}
