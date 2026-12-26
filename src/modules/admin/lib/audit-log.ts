import { adminRoutes } from "@/config/routes";

import { adminContent } from "../content";

const copy = adminContent.auditLog;

const PAGE_SIZE = 20;
const DEFAULT_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

/** A public code, e.g. VEN-9x8y7z6w. */
const CODE = /^[A-Za-z]{3}-[0-9A-Za-z]{8}$/;
const HANDLE = /^@?[a-z0-9._]{3,30}$/;

/** The filters as in the page's address, named as the API names them. "" is not set. */
export type AuditFilters = {
  /** Days in India (YYYY-MM-DD), both included. */
  since: string;
  until: string;
  actor_type: string;
  actor: string;
  about: string;
  action: string;
};

const FILTER_KEYS = [
  "since",
  "until",
  "actor_type",
  "actor",
  "about",
  "action",
] as const satisfies readonly (keyof AuditFilters)[];

/** Handles are lowercase; codes work in any case. */
export function cleanReference(text: string) {
  const reference = text.trim();
  return CODE.test(reference) ? reference : reference.toLowerCase();
}

export const isReference = (text: string) =>
  CODE.test(text) || HANDLE.test(text);

/** Whether a value from the log can be clicked to filter by it. */
export const isLinkable = (ref: string) =>
  CODE.test(ref) || (ref.startsWith("@") && HANDLE.test(ref));

/** Today in India, like every date in the panel. */
export const todayInIndia = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

export function addDays(day: string, days: number) {
  return new Date(Date.parse(`${day}T00:00:00Z`) + days * DAY_MS)
    .toISOString()
    .slice(0, 10);
}

export function isDay(text: string) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(text) &&
    !Number.isNaN(Date.parse(`${text}T00:00:00Z`)) &&
    addDays(text, 0) === text
  );
}

/** The days the filters cover, with the default filled in: the last 30 days. */
export function shownRange(
  { since, until }: Pick<AuditFilters, "since" | "until">,
  today: string,
) {
  const end = until || today;
  return { since: since || addDays(end, -DEFAULT_DAYS), until: end };
}

const isOption = (options: readonly { value: string }[], value: string) =>
  options.some((option) => option.value === value);

/** Reads the page's address. Anything the API would refuse is left out. */
export function readAddress(params: URLSearchParams) {
  const pick = (key: keyof AuditFilters, isValid: (v: string) => boolean) => {
    const value = params.get(key) ?? "";
    return isValid(value) ? value : "";
  };
  const page = params.get("page") ?? "";
  const filters: AuditFilters = {
    since: pick("since", isDay),
    until: pick("until", isDay),
    actor_type: pick("actor_type", (v) => isOption(copy.actorOptions, v)),
    actor: pick("actor", isReference),
    about: pick("about", isReference),
    action: pick("action", (v) => isOption(copy.actionOptions, v)),
  };
  return { filters, page: /^[1-9]\d{0,5}$/.test(page) ? Number(page) : 1 };
}

/** The page's address for these filters; opens on the first page. */
export function auditLogHref(filters: Partial<AuditFilters>, page = 1) {
  const params = new URLSearchParams();
  for (const key of FILTER_KEYS) {
    const value = filters[key];
    if (value) params.set(key, value);
  }
  if (page > 1) params.set("page", String(page));
  return params.size > 0
    ? `${adminRoutes.auditLog}?${params}`
    : adminRoutes.auditLog;
}

/** What to ask the API. Without an end day, the API's own end is used: now. */
export function toApiQuery(filters: AuditFilters, page: number, today: string) {
  const { since } = shownRange(filters, today);
  const at = (day: string, time: string) =>
    new Date(`${day}T${time}+05:30`).toISOString();
  return {
    page,
    size: PAGE_SIZE,
    since: at(since, "00:00:00.000"),
    until: filters.until ? at(filters.until, "23:59:59.999") : undefined,
    actor_type: filters.actor_type || undefined,
    actor: filters.actor || undefined,
    about: filters.about || undefined,
    action: filters.action || undefined,
  };
}

/** "status_reason" -> "Status reason" */
export function readableKey(key: string) {
  const words = key.replaceAll("_", " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** One recorded value as text: lists with commas, small objects as "key: value". */
export function readableValue(value: unknown): string {
  if (value === null || value === undefined || value === "")
    return adminContent.emptyValue;
  if (typeof value === "boolean") return value ? copy.yes : copy.no;
  if (Array.isArray(value))
    return value.map(readableValue).join(", ") || adminContent.emptyValue;
  if (typeof value === "object")
    return (
      Object.entries(value)
        .map(([key, inner]) => `${readableKey(key)}: ${readableValue(inner)}`)
        .join(", ") || adminContent.emptyValue
    );
  return String(value);
}
