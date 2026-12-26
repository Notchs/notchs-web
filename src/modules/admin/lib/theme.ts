import { useSyncExternalStore } from "react";

import { adminContent } from "../content";

/** "device" follows the phone's or computer's own light or dark setting. */
export type AdminTheme = (typeof adminContent.theme.options)[number]["value"];

/** Kept on this browser only: a display choice, nothing about the person. */
const KEY = "notchs-admin-theme";

const listeners = new Set<() => void>();
/** The choice made in this tab, for browsers that block storage. */
let chosen: AdminTheme | null = null;

const toTheme = (value: string | null): AdminTheme =>
  value === "light" || value === "dark" ? value : "device";

function read(): AdminTheme {
  if (chosen) return chosen;
  try {
    return toTheme(window.localStorage.getItem(KEY));
  } catch {
    return "device";
  }
}

export function setAdminTheme(theme: AdminTheme) {
  chosen = theme;
  try {
    window.localStorage.setItem(KEY, theme);
  } catch {
    // Blocked storage: the choice lasts until the page is reloaded.
  }
  listeners.forEach((listener) => listener());
}

/** Another tab changed the theme (key is null when storage was cleared). */
function onStorage(event: StorageEvent) {
  if (event.key !== KEY && event.key !== null) return;
  chosen = toTheme(event.newValue);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

export const useAdminTheme = () =>
  useSyncExternalStore<AdminTheme>(subscribe, read, () => "device");
