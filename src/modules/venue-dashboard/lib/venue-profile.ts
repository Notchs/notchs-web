import { content } from "../content";
import { VENUE_DATA_MODE } from "../services/config";
import type { VenueProfile } from "../types";

const { errors } = content.venuePage;

export const VENUE_PAGE_LIMITS = {
  description: 280,
} as const;

export type ProfileField =
  | "name"
  | "category"
  | "description"
  | "logo"
  | "cover"
  | "phone"
  | "country"
  | "state"
  | "city"
  | "area"
  | "address"
  | "pincode"
  | "mapsUrl"
  | "instagram"
  | "websiteUrl"
  | "email"
  | "whatsapp"
  | "hours";

/** The three steps of the form, and the fields on each. */
export const PROFILE_STEPS: readonly (readonly ProfileField[])[] = [
  ["name", "category", "description", "logo", "cover", "phone"],
  ["country", "state", "city", "area", "address", "pincode", "mapsUrl"],
  ["instagram", "websiteUrl", "email", "whatsapp", "hours"],
];

/**
 * Fields the API can't store yet. On real data they show as "Soon" and are
 * neither required nor sent; on example data every field works.
 */
export const PENDING_FIELDS: ReadonlySet<ProfileField> = new Set(
  VENUE_DATA_MODE === "api"
    ? [
        "logo",
        "cover",
        "country",
        "state",
        "city",
        "pincode",
        "mapsUrl",
        "email",
        "whatsapp",
      ]
    : [],
);

const isHttpUrl = (value: string) => /^https?:\/\/\S+\.\S+/.test(value);
const INSTAGRAM_URL =
  /^(?:https?:\/\/)?(?:www\.)?instagram\.com\/([a-z0-9._]{1,30})\/?(?:\?.*)?$/i;
const INSTAGRAM_HANDLE = /^@?([a-z0-9._]{1,30})$/i;

/** "kahwahouse" from a profile link or a handle; null when it's neither. */
export function instagramHandle(value: string) {
  const text = value.trim();
  return (
    text.match(INSTAGRAM_URL)?.[1] ?? text.match(INSTAGRAM_HANDLE)?.[1] ?? null
  );
}

/** The days the venue is open, Monday first. */
export const openDays = (profile: VenueProfile) =>
  profile.hours.map((day) => !day.closed);

/** One opening and closing time, taken from the first open day. */
export function openingTimes(profile: VenueProfile) {
  const day = profile.hours.find((item) => !item.closed) ?? profile.hours[0];
  return { opens: day?.opens ?? "09:00", closes: day?.closes ?? "23:00" };
}

export function profileErrors(profile: VenueProfile) {
  const found: Partial<Record<ProfileField, string>> = {};
  const check = (field: ProfileField, failed: boolean, message: string) => {
    if (failed && !PENDING_FIELDS.has(field)) found[field] = message;
  };
  const phone = profile.phone.trim();
  const whatsapp = profile.whatsapp.replace(/[\s-]/g, "");
  const { opens, closes } = openingTimes(profile);

  // Step 1: basic information.
  check("name", !profile.name.trim(), errors.name);
  check("category", !profile.category, errors.category);
  check(
    "description",
    profile.description.length > VENUE_PAGE_LIMITS.description,
    errors.description,
  );
  check("logo", !profile.hasLogo, errors.logo);
  check("cover", !profile.hasCover, errors.cover);
  if (!phone) check("phone", true, errors.phone);
  else check("phone", !/^[0-9+() -]{10,20}$/.test(phone), errors.phoneFormat);

  // Step 2: location.
  check("country", !profile.country, errors.country);
  check("state", !profile.state, errors.state);
  check("city", !profile.city, errors.city);
  check("area", !profile.area.trim(), errors.area);
  check("address", !profile.address.trim(), errors.address);
  check(
    "pincode",
    !/^[1-9]\d{5}$/.test(profile.pincode.trim()),
    errors.pincode,
  );
  check(
    "mapsUrl",
    Boolean(profile.mapsUrl) && !isHttpUrl(profile.mapsUrl),
    errors.url,
  );

  // Step 3: social and business.
  check(
    "instagram",
    Boolean(profile.instagram.trim()) && !instagramHandle(profile.instagram),
    errors.instagram,
  );
  check(
    "websiteUrl",
    Boolean(profile.websiteUrl) && !isHttpUrl(profile.websiteUrl),
    errors.url,
  );
  check(
    "email",
    Boolean(profile.email) &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email.trim()),
    errors.email,
  );
  check(
    "whatsapp",
    Boolean(whatsapp) && !/^(?:\+?91)?[6-9]\d{9}$/.test(whatsapp),
    errors.whatsapp,
  );
  check(
    "hours",
    openDays(profile).some(Boolean) && opens === closes,
    errors.closes,
  );
  return found;
}
