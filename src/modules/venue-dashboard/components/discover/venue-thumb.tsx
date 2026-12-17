import { cn } from "@/shared/lib/cn";

import type { CityVenue, VenueCategory } from "../../types";

/** Two tones per kind of place, until venues upload their own photo. */
const shades: Record<VenueCategory, [string, string]> = {
  Cafe: ["#6B4A33", "#C8956A"],
  Restaurant: ["#7A2E22", "#E07A5F"],
  Bar: ["#24263A", "#5E6291"],
  "Turf / Gym": ["#24502F", "#7FB069"],
};

export const venueShade = (category: VenueCategory) => {
  const [from, to] = shades[category];
  return `linear-gradient(135deg, ${from}, ${to})`;
};

/** Stand-in for the venue's photo: its first letter on its category's tones. */
export function VenueThumb({
  venue,
  className,
}: {
  venue: CityVenue;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      style={{ background: venueShade(venue.category) }}
      className={cn(
        "grid h-13 w-16 flex-none place-items-center rounded-xl font-display text-lg text-white/92 shadow-[inset_0_-14px_20px_-12px_rgb(0_0_0/0.35)]",
        className,
      )}
    >
      {venue.name[0]}
    </span>
  );
}
