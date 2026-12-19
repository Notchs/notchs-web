import type { City, LngLat } from "../types";

/** Farther than this from every city's centre means we're not there yet. */
const NEARBY_KM = 50;

const EARTH_RADIUS_KM = 6371;
const radians = (degrees: number) => (degrees * Math.PI) / 180;

/** Straight-line distance over the ground (haversine). */
export function distanceKm([lngA, latA]: LngLat, [lngB, latB]: LngLat) {
  const a =
    Math.sin(radians(latB - latA) / 2) ** 2 +
    Math.cos(radians(latA)) *
      Math.cos(radians(latB)) *
      Math.sin(radians(lngB - lngA) / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(a)));
}

/** The nearest city within 50 km, or null. Runs in the browser only. */
export function nearestCity(cities: readonly City[], at: LngLat): City | null {
  let nearest: City | null = null;
  let best = NEARBY_KM;
  for (const city of cities) {
    if (!city.center) continue;
    const distance = distanceKm(at, city.center);
    if (distance <= best) {
      best = distance;
      nearest = city;
    }
  }
  return nearest;
}
