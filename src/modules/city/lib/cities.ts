import { ApiError, apiRequest } from "@/shared/lib/api-client";
import { sessionRequest } from "@/shared/lib/session";
import { forgetSignedIn } from "@/shared/lib/signed-in";

import type { City, LngLat } from "../types";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isText = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

function toCenter(value: unknown): LngLat | null {
  if (!Array.isArray(value)) return null;
  const [lng, lat] = value as unknown[];
  return Number.isFinite(lng) &&
    Number.isFinite(lat) &&
    Math.abs(lng as number) <= 180 &&
    Math.abs(lat as number) <= 90
    ? [lng as number, lat as number]
    : null;
}

/** One city from the API (untrusted), or null if anything about it is off. */
function toCity(value: unknown): City | null {
  if (!isRecord(value)) return null;
  const { id, slug, name, center } = value;
  return isText(id) && isText(slug) && isText(name)
    ? { id, slug, name: name.trim(), center: toCenter(center) }
    : null;
}

/** The live cities, in the API's order (GET /cities, no login). */
export async function fetchCities(signal: AbortSignal): Promise<City[]> {
  const payload = await apiRequest<unknown>("/cities", { signal });
  const data = isRecord(payload) ? payload.data : null;
  return Array.isArray(data)
    ? data.map(toCity).filter((city) => city !== null)
    : [];
}

/** The signed-in customer's home city id (GET /me). It is only ever read here. */
export async function fetchHomeCityId(
  signal: AbortSignal,
): Promise<string | null> {
  try {
    const payload = await sessionRequest("user")<unknown>("/me", { signal });
    const me = isRecord(payload) ? payload.data : null;
    const city = isRecord(me) ? me.city : null;
    return isRecord(city) && isText(city.id) ? city.id : null;
  } catch (error) {
    // The login has ended: don't ask again until they sign in.
    if (error instanceof ApiError && error.status === 401) forgetSignedIn();
    return null;
  }
}
