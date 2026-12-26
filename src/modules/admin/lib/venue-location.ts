import { ApiError } from "@/shared/lib/api-client";

/**
 * The "Set location" box's rules, apart from the screen: reading what the
 * admin typed, building the request, and turning the API's refusals into
 * messages on the right field. The pin inside a Google Maps link is read by
 * the API, never here.
 */

export const MAPS_URL_MAX_LENGTH = 500;
/** The API keeps 6 decimals (about 10 cm); Google copies more. */
export const COORDINATE_DECIMALS = 6;

export type LocationMode = "link" | "coordinates";

export type LocationDraft = {
  mode: LocationMode;
  link: string;
  latitude: string;
  longitude: string;
  /** "" keeps the venue's current area. */
  areaId: string;
};

export type LocationField = "link" | "latitude" | "longitude" | "area";
export type LocationErrors = Partial<Record<LocationField | "form", string>>;

/** What PATCH /admin/venues/{code}/location takes: a link or coordinates, not both. */
export type LocationRequest =
  | { google_maps_url: string; area_id?: string }
  | { latitude: string; longitude: string; area_id?: string }
  | { area_id: string };

export type LocationMessages = {
  linkRequired: string;
  linkTooLong: string;
  linkNotHttps: string;
  latitudeRequired: string;
  longitudeRequired: string;
  notANumber: string;
  latitudeRange: string;
  longitudeRange: string;
  unreadableLink: string;
  areaInvalid: string;
  venueNotFound: string;
  denied: string;
  failed: string;
};

const DECIMAL = /^[+-]?(\d+(\.\d*)?|\.\d+)$/;

/**
 * "23.0194684, 72.5289203" (as Google copies a dropped pin) as its two
 * numbers. Null for anything else, a link included.
 */
export function splitCoordinates(text: string) {
  const match =
    /^\s*([+-]?\d{1,3}(?:\.\d+)?)\s*[,\s]\s*([+-]?\d{1,3}(?:\.\d+)?)\s*$/.exec(
      text,
    );
  return match ? { latitude: match[1], longitude: match[2] } : null;
}

/**
 * Rounds a decimal written as text to 6 places, half away from zero, without
 * floating-point error: "23.0194685" -> "23.019469". Null if it isn't a number.
 */
export function roundCoordinate(text: string): string | null {
  const value = text.trim();
  if (!DECIMAL.test(value)) return null;
  const negative = value.startsWith("-");
  const [whole, fraction = ""] = value.replace(/^[+-]/, "").split(".");
  const kept = (fraction + "0".repeat(COORDINATE_DECIMALS)).slice(
    0,
    COORDINATE_DECIMALS,
  );
  let scaled = BigInt((whole || "0") + kept);
  if ((fraction[COORDINATE_DECIMALS] ?? "0") >= "5") scaled += BigInt(1);
  const digits = scaled.toString().padStart(COORDINATE_DECIMALS + 1, "0");
  const integer = digits.slice(0, -COORDINATE_DECIMALS);
  const decimals = digits.slice(-COORDINATE_DECIMALS).replace(/0+$/, "");
  const rounded = decimals ? `${integer}.${decimals}` : integer;
  return negative && /[1-9]/.test(rounded) ? `-${rounded}` : rounded;
}

function checkCoordinate(
  text: string,
  limit: 90 | 180,
  messages: LocationMessages,
): { value: string } | { error: string } {
  if (!text.trim()) {
    return {
      error:
        limit === 90 ? messages.latitudeRequired : messages.longitudeRequired,
    };
  }
  const value = roundCoordinate(text);
  if (value === null) return { error: messages.notANumber };
  if (Math.abs(Number(value)) > limit) {
    return {
      error: limit === 90 ? messages.latitudeRange : messages.longitudeRange,
    };
  }
  return { value };
}

/**
 * The request for what the admin typed, or the reasons it can't be sent.
 * With nothing typed but an area picked, only the area is sent.
 */
export function buildLocationRequest(
  draft: LocationDraft,
  messages: LocationMessages,
): { request: LocationRequest } | { errors: LocationErrors } {
  const area = draft.areaId ? { area_id: draft.areaId } : {};
  const link = draft.link.trim();
  const nothingTyped =
    draft.mode === "link"
      ? !link
      : !draft.latitude.trim() && !draft.longitude.trim();
  if (nothingTyped && draft.areaId)
    return { request: { area_id: draft.areaId } };

  if (draft.mode === "link") {
    if (!link) return { errors: { link: messages.linkRequired } };
    if (link.length > MAPS_URL_MAX_LENGTH) {
      return { errors: { link: messages.linkTooLong } };
    }
    if (!link.startsWith("https://")) {
      return { errors: { link: messages.linkNotHttps } };
    }
    return { request: { google_maps_url: link, ...area } };
  }

  const latitude = checkCoordinate(draft.latitude, 90, messages);
  const longitude = checkCoordinate(draft.longitude, 180, messages);
  if ("error" in latitude || "error" in longitude) {
    return {
      errors: {
        ...("error" in latitude && { latitude: latitude.error }),
        ...("error" in longitude && { longitude: longitude.error }),
      },
    };
  }
  return {
    request: {
      latitude: latitude.value,
      longitude: longitude.value,
      ...area,
    },
  };
}

/** The API's field names, for its validation errors (`details[].loc`). */
const API_FIELDS: Record<string, LocationField> = {
  google_maps_url: "link",
  latitude: "latitude",
  longitude: "longitude",
  area_id: "area",
};

/** "Value error, This is not a Google Maps link" -> the reason alone. */
const readable = (message: string) =>
  message.replace(/^Value error,\s*/i, "").trim();

/**
 * What a refused save means for the box: the messages to show, whether to
 * move to the coordinates fields, and whether the venue has gone.
 */
export function explainLocationError(
  error: unknown,
  messages: LocationMessages,
): {
  errors: LocationErrors;
  switchToCoordinates?: boolean;
  venueGone?: boolean;
} {
  if (!(error instanceof ApiError) || error.status >= 500) {
    return { errors: { form: messages.failed } };
  }
  switch (error.code) {
    case "admin.maps_link_unreadable":
      return {
        errors: { latitude: messages.unreadableLink },
        switchToCoordinates: true,
      };
    case "admin.venue_area_invalid":
      return { errors: { area: messages.areaInvalid } };
    case "admin.venue_not_found":
      return { errors: { form: messages.venueNotFound }, venueGone: true };
    case "admin.permission_denied":
    case "auth.admin_role_required":
      return { errors: { form: messages.denied } };
  }
  if (error.status === 422 && Array.isArray(error.details)) {
    const errors: LocationErrors = {};
    for (const item of error.details as { loc?: unknown[]; msg?: string }[]) {
      const field = API_FIELDS[String(item.loc?.at(-1) ?? "")];
      const text = readable(item.msg ?? "");
      if (field && text && !errors[field]) errors[field] = text;
    }
    if (Object.keys(errors).length > 0) return { errors };
  }
  // A 401 here means the login couldn't be renewed: the API says so.
  return { errors: { form: error.message || messages.failed } };
}

/** Opens Google Maps at a pin. Coordinates only, so nothing else is sent. */
export const googleMapsPinUrl = (latitude: string, longitude: string) =>
  `https://www.google.com/maps?q=${encodeURIComponent(latitude)},${encodeURIComponent(longitude)}`;
