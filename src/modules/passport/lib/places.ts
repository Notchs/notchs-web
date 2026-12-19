import { routes } from "@/config/routes";

import {
  getNotches,
  getPlaces,
  type Notch,
  type PlaceKind,
  type VisitedPlace,
} from "./api";

/** The most Notchs the API sends in one page. */
const PAGE_SIZE = 50;

/** Pages read at most when looking for one place's visits. */
const MAX_PAGES = 20;

/** A visited place's page. */
export const placeHref = (venueCode: string) =>
  `${routes.passportPlaces}/${encodeURIComponent(venueCode)}`;

const keyOf = (name: string, area: string | null) => `${name}|${area ?? ""}`;

/**
 * Links a Notch to its place's page. The API sends a Notch with its place's
 * name and area but no code, so two places that share both get no link.
 */
export function placeLinks(kinds: PlaceKind[] | undefined) {
  const codes = new Map<string, string | null>();
  for (const venue of kinds?.flatMap((kind) => kind.venues) ?? []) {
    const key = keyOf(venue.venue_name, venue.area);
    codes.set(key, codes.has(key) ? null : venue.venue_code);
  }
  return (notch: Notch) => {
    const code = codes.get(keyOf(notch.venue_name, notch.venue_area));
    return code ? placeHref(code) : undefined;
  };
}

/** My Notchs at one place, newest first; null if they can't all be found. */
async function visitsAt(venue: VisitedPlace): Promise<Notch[] | null> {
  const key = keyOf(venue.venue_name, venue.area);
  const visits: Notch[] = [];
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const { items, pages } = await getNotches(page, PAGE_SIZE);
    visits.push(
      ...items.filter((n) => keyOf(n.venue_name, n.venue_area) === key),
    );
    if (visits.length >= venue.visits || page >= pages) break;
  }
  return visits.length === venue.visits ? visits : null;
}

export type PlaceVisits = {
  venue: VisitedPlace;
  kind: PlaceKind;
  visits: Notch[] | null;
};

/** One place I've been to, with my visits there; null if I haven't been. */
export async function getPlaceVisits(
  venueCode: string,
): Promise<PlaceVisits | null> {
  const kinds = await getPlaces();
  for (const kind of kinds) {
    const venue = kind.venues.find((item) => item.venue_code === venueCode);
    if (venue) {
      // A Notch can't be told apart between places that share name and area.
      const key = keyOf(venue.venue_name, venue.area);
      const alike = kinds
        .flatMap((other) => other.venues)
        .filter((item) => keyOf(item.venue_name, item.area) === key);
      const visits = alike.length === 1 ? await visitsAt(venue) : null;
      return { venue, kind, visits };
    }
  }
  return null;
}
