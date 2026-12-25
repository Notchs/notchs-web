import { mapConfig } from "@/config/map";
import { distanceKm, type LngLat } from "@/modules/city";
import { ApiError, apiRequest } from "@/shared/lib/api-client";

/** A live place on Notchs, as the homepage map shows it. */
export type Place = {
  code: string;
  name: string;
  area: string | null;
  /** The API's kind of place, e.g. "cafe", "turf_gym". */
  category: string;
  isCafe: boolean;
  /** [longitude, latitude] */
  lngLat: [number, number];
  /**
   * Cafés only, from the API; null when it has none or while ranks are
   * hidden. Other kinds are ranked among themselves, so their rank isn't shown.
   */
  rank: number | null;
  /**
   * False: temporarily closed. It stays on the map, greyed out, with no rank.
   * The API never says why, so neither does the site.
   */
  isOpen: boolean;
};

export type PlaceMap = {
  /**
   * Open places first: cafés (in rank order when ranks show, otherwise A to
   * Z, never by a hidden rank), then every other place A to Z. Temporarily
   * closed places come after them, in the API's order.
   */
  places: Place[];
  /** At least `mapConfig.minRankedCafes` cafés have a rank. */
  showRanks: boolean;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isText = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

/** One GeoJSON feature from the API, or null if anything about it is off. */
function toPlace(feature: unknown): Place | null {
  if (!isRecord(feature)) return null;
  const { geometry, properties } = feature;
  if (!isRecord(geometry) || !isRecord(properties)) return null;
  const [lng, lat] = Array.isArray(geometry.coordinates)
    ? geometry.coordinates
    : [];
  if (
    typeof lng !== "number" ||
    typeof lat !== "number" ||
    !Number.isFinite(lng) ||
    !Number.isFinite(lat) ||
    Math.abs(lng) > 180 ||
    Math.abs(lat) > 90
  ) {
    return null;
  }
  const { venue_code, name, area, category, rank, is_open } = properties;
  if (!isText(venue_code) || !isText(name) || !isText(category)) return null;
  const isCafe = category === "cafe";
  // Only a clear "false" closes a place; an older API doesn't send the field.
  const isOpen = is_open !== false;
  return {
    code: venue_code,
    name: name.trim(),
    area: isText(area) ? area.trim() : null,
    category,
    isCafe,
    lngLat: [lng, lat],
    rank:
      isOpen && isCafe && Number.isInteger(rank) && (rank as number) >= 1
        ? (rank as number)
        : null,
    isOpen,
  };
}

/**
 * Checks the API's answer (it is untrusted) and keeps only well-formed places.
 * The ranks are the API's; nothing here works one out.
 */
function toPlaceMap(payload: unknown): PlaceMap {
  const data = isRecord(payload) ? payload.data : null;
  const venues = isRecord(data) ? data.venues : null;
  if (!isRecord(venues) || !Array.isArray(venues.features)) {
    throw new Error("Unexpected answer from GET /venues/map.");
  }

  const places = venues.features.map(toPlace).filter((place) => place !== null);
  const open = places.filter((place) => place.isOpen);
  const closed = places.filter((place) => !place.isOpen);
  const cafes = open.filter((place) => place.isCafe);
  const others = open.filter((place) => !place.isCafe);
  const showRanks =
    cafes.filter((cafe) => cafe.rank !== null).length >=
    mapConfig.minRankedCafes;
  const byName = (a: Place, b: Place) => a.name.localeCompare(b.name);
  const byRank = (a: Place, b: Place) =>
    (a.rank ?? Infinity) - (b.rank ?? Infinity) || byName(a, b);

  return {
    places: [
      ...(showRanks
        ? cafes.sort(byRank)
        : cafes.map((cafe) => ({ ...cafe, rank: null })).sort(byName)),
      ...others.sort(byName),
      ...closed,
    ],
    showRanks,
  };
}

/**
 * Asks the API for a city's live places: GET /venues/map?city=<slug>
 * (every kind; the website highlights and ranks the cafés). Works on the
 * server (straight to the API) and in the browser (through the site's /api
 * proxy). A city that isn't live (404) has no places; any other failure throws.
 */
export async function fetchPlaceMap(
  city: string,
  signal: AbortSignal,
): Promise<PlaceMap> {
  try {
    return toPlaceMap(
      await apiRequest<unknown>("/venues/map", { query: { city }, signal }),
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return { places: [], showRanks: false };
    }
    throw error;
  }
}

/**
 * The same places, nearest to `at` first, with the temporarily closed ones
 * still after the open ones. Sorted here, in the browser.
 */
export const closestFirst = (map: PlaceMap, at: LngLat): PlaceMap => ({
  ...map,
  places: map.places
    .map((place) => ({ place, km: distanceKm(at, place.lngLat) }))
    .sort(
      (a, b) => Number(b.place.isOpen) - Number(a.place.isOpen) || a.km - b.km,
    )
    .map(({ place }) => place),
});
