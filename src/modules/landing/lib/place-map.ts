import "server-only";

import { cacheLife } from "next/cache";

import { mapConfig } from "@/config/map";

import { fetchPlaceMap, type PlaceMap } from "./place-data";

/** The server waits this long at most, so a sleeping API never holds up a visit. */
const TIMEOUT_MS = 8000;

/**
 * The default city's places as the server last saw them, for the page's HTML
 * (search engines, and the first thing visitors see). Refreshed in the
 * background after 5 minutes and never served older than 15; the browser also
 * asks the API itself (CityPulseView), so visitors end up with what it says
 * now. Null when the API can't be reached. Read at visit time only (CityPulse),
 * never while building, so the homepage itself never expires.
 */
export async function getPlaceMap(): Promise<PlaceMap | null> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 300, expire: 900 });
  try {
    return await fetchPlaceMap(
      mapConfig.city.slug,
      AbortSignal.timeout(TIMEOUT_MS),
    );
  } catch {
    // Not deployed yet, down or slow.
    return null;
  }
}
