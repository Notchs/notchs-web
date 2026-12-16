import { Suspense } from "react";

import { getPlaceMap } from "../lib/place-map";
import { CityPulseBoundary } from "./city-pulse-fallback";
import { CityPulseView } from "./city-pulse-view";

/** The places the server last fetched, for the page's HTML. */
async function CityPulseWithPlaces() {
  return <CityPulseView initial={await getPlaceMap()} />;
}

/**
 * "What's happening around your city?": the Ahmedabad map. The server puts
 * the live places it last fetched into the page's HTML; the browser then asks
 * the API again when the page loads (CityPulseView). With no places, or no
 * API, it shows the example Saturday tour.
 *
 * The API can be slow to wake up (it sleeps when idle), so the map section
 * has its own boundaries: while the places load it shows the example map,
 * and if getting them fails it falls back to the example map, instead of
 * holding up or breaking the whole homepage. Cached places are still part of
 * the prerendered HTML, so search engines see them as before.
 */
export function CityPulse() {
  return (
    <CityPulseBoundary>
      <Suspense fallback={<CityPulseView initial={null} />}>
        <CityPulseWithPlaces />
      </Suspense>
    </CityPulseBoundary>
  );
}
