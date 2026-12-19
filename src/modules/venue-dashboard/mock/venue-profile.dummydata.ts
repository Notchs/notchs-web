import { VENUE_CATEGORIES } from "../content";
import type { VenueProfileResponse } from "../types";
import { MOCK_VENUE_NAME } from "./shared.dummydata";

export const venueProfileDummyData: VenueProfileResponse = {
  profile: {
    name: MOCK_VENUE_NAME,
    category: "Cafe",
    tagline: "Filter coffee and late-night chai.",
    description:
      "A small cafe off Law Garden doing South Indian filter coffee, cutting chai and bun maska till late. Big tables, good Wi-Fi, quiet before 6.",
    menuUrl: "https://kahwahouse.example/menu",
    websiteUrl: "https://kahwahouse.example",
    instagram: "https://instagram.com/kahwahouse",
    email: "hello@kahwahouse.example",
    whatsapp: "",
    country: "India",
    state: "Gujarat",
    city: "Ahmedabad",
    area: "Navrangpura",
    address: "12, Sahjanand Complex, near Law Garden, Navrangpura",
    pincode: "380009",
    mapsUrl: "",
    phone: "98250 00000",
    amenities: ["Wi-Fi", "Late night", "Outdoor"],
    visibleOnDiscover: true,
    hasLogo: true,
    hasCover: true,
    galleryCount: 5,
    hasVideo: false,
    // Open every day but Monday, 9 AM to 11 PM.
    hours: Array.from({ length: 7 }, (_, day) => ({
      opens: "09:00",
      closes: "23:00",
      closed: day === 0,
    })),
  },
  stats: {
    visitsLabel: "312",
    ratingLabel: "4.6",
    rankLabel: "#4",
    foundingBadge: "Founding #7",
    coordinates: "23.0258° N, 72.5603° E",
  },
  categories: [...VENUE_CATEGORIES],
  areaOptions: [
    "Navrangpura",
    "Vastrapur",
    "Prahlad Nagar",
    "CG Road",
    "Sindhu Bhavan Road",
    "Satellite",
    "Bodakdev",
  ],
  categoryEditable: true,
  amenityOptions: [
    "Wi-Fi",
    "Late night",
    "Outdoor",
    "Pet-friendly",
    "Live music",
    "Power sockets",
    "Parking",
    "Wheelchair access",
  ],
};
