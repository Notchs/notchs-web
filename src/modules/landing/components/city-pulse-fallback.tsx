"use client";

import { catchError } from "next/error";

import { CityPulseView } from "./city-pulse-view";

/**
 * If getting the places fails in a way the server didn't catch, only the map
 * section falls back, to the example Saturday tour, never the whole homepage.
 * The browser still asks the API for the places as the page loads.
 */
export const CityPulseBoundary = catchError(function CityPulseError() {
  return <CityPulseView initial={null} />;
});
