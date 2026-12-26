import { adminRoutes } from "@/config/routes";

import { adminContent } from "../content";
import { addDays, isDay } from "./audit-log";

const PAGE_SIZE = 20;
/** The API's default range: 30 days, today included. */
const DAYS_BEFORE = 29;

const VENUE_CODE = /^VEN-[0-9A-Z]{8}$/;
const HANDLE = /^[a-z0-9._]{3,30}$/;

/** The filters as in the page's address, named as the API names them. "" is not set. */
export type RedemptionFilters = {
  venue_code: string;
  status: string;
  /** Without the "@". */
  handle: string;
  /** Days in India (YYYY-MM-DD), both included. */
  since: string;
  until: string;
};

const FILTER_KEYS = [
  "venue_code",
  "status",
  "handle",
  "since",
  "until",
] as const satisfies readonly (keyof RedemptionFilters)[];

export const cleanVenueCode = (text: string) => text.trim().toUpperCase();
export const cleanHandle = (text: string) =>
  text.trim().toLowerCase().replace(/^@/, "");
export const isVenueCode = (text: string) => VENUE_CODE.test(text);
export const isHandle = (text: string) => HANDLE.test(text);

type Range = Pick<RedemptionFilters, "since" | "until">;

/** The days the filters cover, with an empty end filled in as the API does. */
export function shownDays({ since, until }: Range, today: string): Range {
  const end = until || today;
  return { since: since || addDays(end, -DAYS_BEFORE), until: end };
}

/**
 * The range for the address: both days, or neither for the usual 30, so that
 * a kept link moves with the days.
 */
export function daysForAddress(range: Range, today: string): Range {
  const days = shownDays(range, today);
  const usual = shownDays({ since: "", until: "" }, today);
  return days.since === usual.since && days.until === usual.until
    ? { since: "", until: "" }
    : days;
}

/** Reads the page's address. Anything the API would refuse is left out. */
export function readRedemptionsAddress(params: URLSearchParams) {
  const pick = (value: string, isValid: (value: string) => boolean) =>
    isValid(value) ? value : "";
  const get = (key: string) => params.get(key) ?? "";
  const page = get("page");
  const filters: RedemptionFilters = {
    venue_code: pick(cleanVenueCode(get("venue_code")), isVenueCode),
    status: pick(get("status"), (status) =>
      adminContent.redemptions.statusOptions.some(
        ({ value }) => value === status,
      ),
    ),
    handle: pick(cleanHandle(get("handle")), isHandle),
    since: pick(get("since"), isDay),
    until: pick(get("until"), isDay),
  };
  return { filters, page: /^[1-9]\d{0,5}$/.test(page) ? Number(page) : 1 };
}

/** The Redemptions page's address for these filters; opens on the first page. */
export function redemptionsHref(filters: Partial<RedemptionFilters>, page = 1) {
  const params = new URLSearchParams();
  for (const key of FILTER_KEYS) {
    const value = filters[key];
    if (value) params.set(key, value);
  }
  if (page > 1) params.set("page", String(page));
  return params.size > 0
    ? `${adminRoutes.redemptions}?${params}`
    : adminRoutes.redemptions;
}

/** What to ask the API. Empty filters are left out: it refuses `handle=`. */
export function toRedemptionsQuery(filters: RedemptionFilters, page: number) {
  return {
    page,
    size: PAGE_SIZE,
    venue_code: filters.venue_code || undefined,
    status: filters.status || undefined,
    handle: filters.handle || undefined,
    since: filters.since || undefined,
    until: filters.until || undefined,
  };
}
