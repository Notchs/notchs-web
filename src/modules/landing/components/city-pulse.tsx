import { Suspense } from "react";

import { getPlaceMap } from "../lib/place-map";
import { CityPulseBoundary } from "./city-pulse-fallback";
import { CityPulseView } from "./city-pulse-view";

/** The places the server last fetched, for the page's HTML. */
async function CityPulseWithPlaces() {
  return <CityPulseView initial={await getPlaceMap()} />;
}

/**
 * "What's happening around your city?": the map of the open city. The server
 * puts the default city's places, as last fetched, into the page's HTML; the
 * browser then asks the API for the visitor's city (CityPulseView).
 *
 * The API can be slow to wake up (it sleeps when idle), so the map section
 * has its own boundaries: while the places load it shows an empty map, and if
 * getting them fails only this section waits for the browser's own call,
 * instead of holding up or breaking the whole homepage.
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
