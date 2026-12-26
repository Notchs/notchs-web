import type { WeekDay } from "@/shared/types/venue-profile";

/*
 * What a venue's details must look like, on the venue's own form and on the
 * admin panel's. The API checks them again (notchs-api `VenueProfileUpdate`).
 */

/** Monday first, as the screens show the week. */
export const WEEK = [
  "mon",
  "tue",
  "wed",
  "thu",
  "fri",
  "sat",
  "sun",
] as const satisfies readonly WeekDay[];

export const DEFAULT_OPENS = "09:00";
export const DEFAULT_CLOSES = "23:00";

export const DESCRIPTION_LIMIT = 280;

export const isHttpUrl = (value: string) => /^https?:\/\/\S+\.\S+/.test(value);

export const isContactNumber = (value: string) =>
  /^[0-9+() -]{10,20}$/.test(value);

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
