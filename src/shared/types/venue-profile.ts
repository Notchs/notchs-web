/** "09:00" to "23:00", in India. Closing before opening means after midnight. */
export type TimeRange = [string, string];

export type WeekDay = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

/** A missing or empty day is closed. */
export type OpeningHours = Partial<Record<WeekDay, TimeRange[]>>;

/**
 * A venue's profile as the API sends it (notchs-api `VenueProfileOut`), to the
 * venue itself and to the admin panel.
 */
export type ApiVenueProfile = {
  venue_code: string;
  name: string;
  category: string;
  category_name: string;
  scan_code: string;
  status: string;
  city: string;
  area_id: string | null;
  area: string | null;
  address: string | null;
  landmark: string | null;
  /** The one-line tagline. */
  tagline: string | null;
  full_description: string | null;
  menu_url: string | null;
  website_url: string | null;
  instagram_handle: string | null;
  contact_phone: string | null;
  amenities: string[];
  visible_on_discover: boolean;
  opening_hours: OpeningHours | null;
  /** The areas of its city. */
  area_options: { id: string; name: string }[];
  amenity_options: string[];
};
