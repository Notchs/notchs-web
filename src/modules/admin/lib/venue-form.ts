import {
  DEFAULT_CLOSES,
  DEFAULT_OPENS,
  DESCRIPTION_LIMIT,
  instagramHandle,
  isContactNumber,
  isHttpUrl,
  WEEK,
} from "@/shared/lib/venue-profile";
import type {
  ApiVenueProfile,
  OpeningHours,
  TimeRange,
} from "@/shared/types/venue-profile";

import { adminContent } from "../content";
import type { VenueChanges } from "./api";

const { errors: copy } = adminContent.venue.form;

export type DayDraft = {
  open: boolean;
  opens: string;
  closes: string;
  /** Later openings the same day (after a break): kept as they are. */
  later: TimeRange[];
};

/** The form as it is typed. The kind of place is not in it. */
export type VenueDraft = {
  name: string;
  tagline: string;
  full_description: string;
  address: string;
  landmark: string;
  area_id: string;
  menu_url: string;
  website_url: string;
  instagram_handle: string;
  contact_phone: string;
  amenities: string[];
  visible_on_discover: boolean;
  /** Monday first. */
  opening_hours: DayDraft[];
};

export type VenueErrors = Partial<Record<keyof VenueDraft, string>>;

export function toDraft(profile: ApiVenueProfile): VenueDraft {
  return {
    name: profile.name,
    tagline: profile.tagline ?? "",
    full_description: profile.full_description ?? "",
    address: profile.address ?? "",
    landmark: profile.landmark ?? "",
    area_id: profile.area_id ?? "",
    menu_url: profile.menu_url ?? "",
    website_url: profile.website_url ?? "",
    instagram_handle: profile.instagram_handle ?? "",
    contact_phone: profile.contact_phone ?? "",
    amenities: profile.amenities,
    visible_on_discover: profile.visible_on_discover,
    opening_hours: WEEK.map((day) => {
      const [first, ...later] = profile.opening_hours?.[day] ?? [];
      return {
        open: first !== undefined,
        opens: first?.[0] ?? DEFAULT_OPENS,
        closes: first?.[1] ?? DEFAULT_CLOSES,
        later,
      };
    }),
  };
}

const blank = (value: string) => value.trim() || null;

function toBody(draft: VenueDraft): Required<VenueChanges> {
  const opening_hours: OpeningHours = {};
  draft.opening_hours.forEach((day, index) => {
    if (day.open)
      opening_hours[WEEK[index]] = [[day.opens, day.closes], ...day.later];
  });
  return {
    name: draft.name.trim(),
    tagline: blank(draft.tagline),
    full_description: blank(draft.full_description),
    address: blank(draft.address),
    landmark: blank(draft.landmark),
    area_id: draft.area_id || null,
    menu_url: blank(draft.menu_url),
    website_url: blank(draft.website_url),
    // As typed when it can't be read, so it counts as changed and is refused.
    instagram_handle:
      instagramHandle(draft.instagram_handle)?.toLowerCase() ??
      blank(draft.instagram_handle),
    contact_phone: blank(draft.contact_phone),
    amenities: draft.amenities.toSorted(),
    visible_on_discover: draft.visible_on_discover,
    opening_hours,
  };
}

/** Only the fields that differ from the saved ones. */
export function changesFrom(
  saved: VenueDraft,
  draft: VenueDraft,
): VenueChanges {
  const before: Record<string, unknown> = toBody(saved);
  return Object.fromEntries(
    Object.entries(toBody(draft)).filter(
      ([key, value]) => JSON.stringify(value) !== JSON.stringify(before[key]),
    ),
  );
}

function hoursError(week: DayDraft[]) {
  const open = week.filter((day) => day.open);
  if (open.some((day) => !day.opens || !day.closes)) return copy.times;
  if (open.some((day) => day.opens === day.closes)) return copy.sameTimes;
}

/**
 * The venue form's own rules, for the changed fields only: a venue that never
 * added its address must not stop an admin from fixing its name.
 */
export function errorsIn(
  draft: VenueDraft,
  changes: VenueChanges,
): VenueErrors {
  const linkError = (value: string) =>
    value.trim() && !isHttpUrl(value.trim()) ? copy.url : undefined;
  const name = draft.name.trim();
  const phone = draft.contact_phone.trim();
  const instagram = draft.instagram_handle.trim();
  const all: VenueErrors = {
    name: name.length < 2 || name.length > 120 ? copy.name : undefined,
    full_description:
      draft.full_description.trim().length > DESCRIPTION_LIMIT
        ? copy.description
        : undefined,
    address: draft.address.trim() ? undefined : copy.address,
    area_id: draft.area_id ? undefined : copy.area,
    menu_url: linkError(draft.menu_url),
    website_url: linkError(draft.website_url),
    instagram_handle:
      instagram && !instagramHandle(instagram) ? copy.instagram : undefined,
    contact_phone: !phone
      ? copy.phone
      : isContactNumber(phone)
        ? undefined
        : copy.phoneFormat,
    opening_hours: hoursError(draft.opening_hours),
  };
  return Object.fromEntries(
    Object.entries(all).filter(([key, error]) => error && key in changes),
  );
}
