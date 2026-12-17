import { content } from "../content";
import type { DayHours, VenueProfile } from "../types";

const { errors, completeness: labels } = content.venuePage;

export const VENUE_PAGE_LIMITS = {
  tagline: 60,
  description: 280,
  gallery: 9,
  minGalleryForComplete: 6,
  minDescriptionForComplete: 80,
} as const;

export type ProfileField =
  | "name"
  | "tagline"
  | "description"
  | "menuUrl"
  | "websiteUrl"
  | "instagram"
  | "phone"
  | "address";

const isHttpUrl = (value: string) => /^https?:\/\/\S+\.\S+/.test(value);

export function profileErrors(profile: VenueProfile) {
  const found: Partial<Record<ProfileField, string>> = {};
  if (!profile.name.trim()) found.name = errors.name;
  if (profile.tagline.length > VENUE_PAGE_LIMITS.tagline)
    found.tagline = errors.tagline;
  if (profile.description.length > VENUE_PAGE_LIMITS.description)
    found.description = errors.description;
  if (profile.menuUrl && !isHttpUrl(profile.menuUrl))
    found.menuUrl = errors.url;
  if (profile.websiteUrl && !isHttpUrl(profile.websiteUrl))
    found.websiteUrl = errors.url;
  if (profile.instagram && !/^[a-z0-9._]{1,30}$/i.test(profile.instagram))
    found.instagram = errors.instagram;
  // Optional; the place's own number as it likes to write it (a landline is fine).
  if (profile.phone.trim() && !/^[0-9+() -]{6,20}$/.test(profile.phone.trim()))
    found.phone = errors.phone;
  if (!profile.address.trim()) found.address = errors.address;
  return found;
}

/** `withMedia` false leaves out logo, cover, photos and video (real venues
 * can't add them until file storage exists). */
export function profileCompleteness(profile: VenueProfile, withMedia = true) {
  const media = [
    { label: labels.logo, done: profile.hasLogo },
    { label: labels.cover, done: profile.hasCover },
    {
      label: labels.photos,
      done: profile.galleryCount >= VENUE_PAGE_LIMITS.minGalleryForComplete,
    },
    { label: labels.video, done: profile.hasVideo },
  ];
  const items = [
    ...(withMedia ? media : []),
    { label: labels.tagline, done: Boolean(profile.tagline) },
    {
      label: labels.description,
      done:
        profile.description.length >=
        VENUE_PAGE_LIMITS.minDescriptionForComplete,
    },
    { label: labels.menu, done: Boolean(profile.menuUrl) },
    { label: labels.instagram, done: Boolean(profile.instagram) },
    { label: labels.amenities, done: profile.amenities.length > 0 },
    { label: labels.hours, done: profile.hours.some((day) => !day.closed) },
  ];
  const done = items.filter((item) => item.done).length;
  return {
    missing: items.filter((item) => !item.done).map((item) => item.label),
    percent: Math.round((done / items.length) * 100),
  };
}

/** "9:00 AM" from "09:00". */
function clock(time: string) {
  const [hour, minute] = time.split(":").map(Number);
  const twelve = hour % 12 === 0 ? 12 : hour % 12;
  return `${twelve}:${String(minute).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`;
}

/** "Mon–Thu 9:00 AM – 11:00 PM, Fri–Sun 9:00 AM – 11:30 PM" */
export function hoursSummary(hours: DayHours[]) {
  const { days } = content.venuePage.profileEditor;
  const { closed, everyDay } = content.listing;
  const spans: { from: number; to: number; text: string }[] = [];
  hours.forEach((day, index) => {
    const text = day.closed
      ? closed
      : `${clock(day.opens)} – ${clock(day.closes)}`;
    const last = spans.at(-1);
    if (last?.text === text) last.to = index;
    else spans.push({ from: index, to: index, text });
  });
  if (spans.length === 1) return `${everyDay}, ${spans[0].text}`;
  return spans
    .map(({ from, to, text }) => {
      const name = from === to ? days[from] : `${days[from]}–${days[to]}`;
      return `${name} ${text}`;
    })
    .join(", ");
}

/** When the venue closes today in India, or null on a closed day. */
export function closesToday(hours: DayHours[]) {
  const name = new Date().toLocaleDateString("en-GB", {
    weekday: "short",
    timeZone: "Asia/Kolkata",
  });
  const today =
    hours[
      content.venuePage.profileEditor.days.findIndex((day) => day === name)
    ];
  return !today || today.closed ? null : clock(today.closes);
}
