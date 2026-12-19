import type { LngLat } from "../types";

const TIMEOUT_MS = 10_000;
/** A position the browser already has from the last few minutes is fine. */
const MAX_AGE_MS = 5 * 60_000;

export type Located =
  { status: "found"; at: LngLat } | { status: "denied" } | { status: "failed" };

/**
 * Asks the browser where the visitor is, which opens its permission popup:
 * call it only from a tap. The position stays in memory in this browser. Never
 * send it to an API, log it or save it.
 */
export function locate(): Promise<Located> {
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        resolve({ status: "found", at: [coords.longitude, coords.latitude] }),
      (error) =>
        resolve({
          status: error.code === error.PERMISSION_DENIED ? "denied" : "failed",
        }),
      { timeout: TIMEOUT_MS, maximumAge: MAX_AGE_MS },
    );
  });
}

/** Whether location is already blocked for this site. Never opens the popup. */
export async function isLocationBlocked() {
  if (!("geolocation" in navigator)) return true;
  try {
    const { state } = await navigator.permissions.query({
      name: "geolocation",
    });
    return state === "denied";
  } catch {
    // Older browsers can't say: the button finds out when it's tapped.
    return false;
  }
}
