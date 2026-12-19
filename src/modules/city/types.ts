/** GeoJSON order: [longitude, latitude]. */
export type LngLat = [number, number];

/** A live city, from GET /cities. */
export type City = {
  id: string;
  slug: string;
  name: string;
  /** Null until the team adds the city's coordinates. */
  center: LngLat | null;
};
