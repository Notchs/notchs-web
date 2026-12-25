"use client";

import { cn } from "@/shared/lib/cn";

import { adminContent } from "../content";
import { setAdminTheme, useAdminTheme } from "../lib/theme";

const copy = adminContent.theme;

/**
 * Puts the chosen theme on the whole page while an admin page is open:
 * globals.css looks for this marker. Without one, the page follows the device.
 */
export function AdminThemeMarker() {
  const theme = useAdminTheme();
  return theme === "device" ? null : <span hidden data-admin-theme={theme} />;
}

/** Device, light or dark; remembered on this browser. */
export function AdminThemeSwitch() {
  const theme = useAdminTheme();
  return (
    <div
      role="group"
      aria-label={copy.label}
      className="grid grid-cols-3 gap-1 rounded-xl bg-block p-1"
    >
      {copy.options.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          aria-pressed={theme === value}
          onClick={() => setAdminTheme(value)}
          className={cn(
            "min-h-10 cursor-pointer rounded-lg text-sm transition-colors duration-150",
            theme === value
              ? "bg-card font-semibold text-foreground shadow-[inset_0_0_0_1px_var(--line)]"
              : "text-muted hover:text-foreground",
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
