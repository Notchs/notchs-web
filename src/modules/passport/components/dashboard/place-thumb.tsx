import { cn } from "@/shared/lib/cn";

import type { PlaceKind } from "../../mock/dashboard.dummydata";

/** Place colours by type, as on the city map. */
export const kindColour: Record<PlaceKind, string> = {
  cafe: "#2f5bd3",
  turf: "#2f8f4e",
  event: "#7a4fd3",
};

/** A place's initial on its type colour, until places have photos. */
export function PlaceThumb({
  name,
  kind,
  size = "md",
}: {
  name: string;
  kind: PlaceKind;
  size?: "sm" | "md" | "lg";
}) {
  return (
    <span
      aria-hidden="true"
      style={{ backgroundColor: kindColour[kind] }}
      className={cn(
        "grid flex-none place-items-center font-display text-white",
        size === "sm" && "size-10 rounded-[10px] text-sm",
        size === "md" && "size-12 rounded-xl text-base",
        size === "lg" && "size-16 rounded-2xl text-2xl",
      )}
    >
      {name.charAt(0)}
    </span>
  );
}
