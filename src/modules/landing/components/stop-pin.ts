import { cn } from "@/shared/lib/cn";

import type { MapStop } from "../lib/map-stops";

/**
 * A City Pulse pin, the same on the still and the live map. Cafés stand out
 * in Volt; temporarily closed places are grey, whatever their kind; the picked
 * stop is the big one. Kept apart from the live map so the homepage doesn't
 * load MapLibre to draw the still one.
 */
export function stopPinClass(
  { isCafe, isOpen }: Pick<MapStop, "isCafe" | "isOpen">,
  current: boolean,
) {
  return cn(
    "grid cursor-pointer place-items-center rounded-full border-2 font-mono text-xs transition-[width,height,background-color,color] duration-500 ease-notch",
    !isOpen
      ? cn(
          "bg-stone text-ink",
          current
            ? "size-14 border-ink font-semibold shadow-lg"
            : "size-11 border-paper hover:bg-paper",
        )
      : current
        ? "size-14 border-ink bg-btn font-semibold text-btn-fg shadow-lg"
        : isCafe
          ? "size-11 border-ink bg-volt font-semibold text-ink hover:bg-paper"
          : "size-11 border-paper bg-ink text-paper hover:bg-graphite",
  );
}
