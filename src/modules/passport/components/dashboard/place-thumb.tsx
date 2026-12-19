import { cn } from "@/shared/lib/cn";

import { safeColour } from "../../lib/format";

/** A place's initial on the colour of its kind, until places have photos. */
export function PlaceThumb({
  name,
  colour,
  size = "md",
}: {
  name: string;
  /** The kind's colour, from the API. */
  colour: string;
  size?: "sm" | "md" | "lg";
}) {
  return (
    <span
      aria-hidden="true"
      style={{ backgroundColor: safeColour(colour) }}
      className={cn(
        "grid flex-none place-items-center font-display text-white",
        size === "sm" && "size-10 rounded-[10px] text-sm",
        size === "md" && "size-12 rounded-xl text-base",
        size === "lg" && "size-16 rounded-2xl text-2xl",
      )}
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}
