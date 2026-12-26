import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * Our own names from `@theme` in globals.css. tailwind-merge can't read the
 * CSS: without this it takes `text-caption` for a colour and drops it next to
 * `text-muted`, and keeps `rounded-control` beside a `rounded-full` that
 * should replace it.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      radius: ["control", "card"],
      shadow: ["popover", "drawer", "dialog"],
      spacing: ["control-sm", "control", "control-lg", "field"],
      text: ["micro", "caption", "ui"],
    },
    classGroups: {
      z: [{ z: ["tooltip", "drawer", "menu"] }],
    },
  },
});

/** Merges conditional class names and resolves conflicting Tailwind utilities. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
