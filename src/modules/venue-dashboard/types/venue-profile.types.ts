export type DayHours = { opens: string; closes: string; closed: boolean };

/** Everything on the public venue page, edited on Content & Venue Page. */
export type VenueProfile = {
  name: string;
  category: string;
  tagline: string;
  /** The short description, up to 280 characters. */
  description: string;
  menuUrl: string;
  websiteUrl: string;
  /** A profile link or a bare handle; the API keeps the handle. */
  instagram: string;
  email: string;
  whatsapp: string;
  country: string;
  state: string;
  city: string;
  /** Area or locality, e.g. "Navrangpura". */
  area: string;
  /** The full street address. */
  address: string;
  pincode: string;
  /** A Google Maps link to the place. */
  mapsUrl: string;
  /** The public contact number. */
  phone: string;
  amenities: string[];
  visibleOnDiscover: boolean;
  hasLogo: boolean;
  hasCover: boolean;
  galleryCount: number;
  hasVideo: boolean;
  /** Monday first. The form sets one opening and closing time for the open days. */
  hours: DayHours[];
};

export type PublicStats = {
  visitsLabel: string;
  ratingLabel: string;
  rankLabel: string;
  foundingBadge: string;
  coordinates: string;
};

export type VenueProfileResponse = {
  profile: VenueProfile;
  stats: PublicStats;
  categories: string[];
  amenityOptions: string[];
  /** Areas of the venue's city, for the area picker. */
  areaOptions: string[];
  /** False when the kind of place can only be changed by the Notchs team. */
  categoryEditable: boolean;
};
