import type { Metadata } from "next";
import type { StaticImageData } from "next/image";

import { routes } from "@/config/routes";
import { siteConfig } from "@/config/site";
import { openGraphBase } from "@/shared/lib/metadata";

import { photoFiles, type PhotoFile } from "./photos";

/** In-page sections the header links to. */
export const sectionIds = {
  howItWorks: "how-it-works",
  map: "city-pulse",
  places: "explore",
  moments: "moments",
  rewards: "rewards",
  venues: "venues",
  faq: "faq",
} as const;

/** Navbar: one link per page (agreed by the team before launch). */
export const navLinks = [
  { label: "About", href: routes.about },
  { label: "For customers", href: routes.customers },
  { label: "For venues", href: routes.venues },
  { label: "Mission", href: routes.mission },
  { label: "Contact", href: routes.contact },
] as const;

export const accessLabel = "Get your passport";
/** Header label on phones, where the full one crowds the logo. */
export const accessLabelShort = "Get started";

export type VenueKind =
  | "cafe"
  | "cricket"
  | "turf"
  | "pickleball"
  | "snooker"
  | "bowling"
  | "gym"
  | "court";

type Photo = { src: StaticImageData; alt: string };

type Venue = {
  kind: VenueKind;
  label: string;
  /** Example venue name used in the sample proof. */
  example: string;
  line: string;
  image: Photo;
};

const photo = (file: PhotoFile, alt: string): Photo => ({
  src: photoFiles[file],
  alt,
});

/*
 * Photos (assets/photos) are CC0 (public domain), with no brand signs or logos,
 * resized for the web and saved as WebP. From Wikimedia Commons: turf, turf-futsal, pickleball,
 * pickleball-courts. All others: wordpress.org/photos.
 */
export const venues: readonly Venue[] = [
  {
    kind: "cafe",
    label: "Cafés",
    example: "Kahwa House",
    line: "Your usual table, finally on the record.",
    image: photo(
      "cafe.webp",
      "A bright café with a long blue bench, small tables and leather chairs",
    ),
  },
  {
    kind: "cricket",
    label: "Box cricket",
    example: "Boundary Box",
    line: "Night matches with the gang, counted.",
    image: photo(
      "turf-cricket.webp",
      "A floodlit box-cricket turf at dusk with stumps on the pitch",
    ),
  },
  {
    kind: "turf",
    label: "Turfs",
    example: "Riverside Turf",
    line: "Every Friday-night five-a-side, counted.",
    image: photo(
      "turf.webp",
      "A floodlit football turf at night with players on the pitch",
    ),
  },
  {
    kind: "pickleball",
    label: "Pickleball",
    example: "Dink Club",
    line: "Sunday doubles, on the record.",
    image: photo(
      "pickleball.webp",
      "An outdoor pickleball court with the net up at dusk",
    ),
  },
  {
    kind: "snooker",
    label: "Snooker",
    example: "Corner Pocket",
    line: "Frames you can actually prove.",
    image: photo(
      "snooker.webp",
      "A rooftop snooker table with the reds racked at sunset",
    ),
  },
  {
    kind: "bowling",
    label: "Bowling",
    example: "Lane Nine",
    line: "Strike nights, notched.",
    image: photo(
      "bowling.webp",
      "A row of polished bowling lanes under bright lights",
    ),
  },
  {
    kind: "gym",
    label: "Gyms",
    example: "Iron Room",
    line: "Show up. Get the Notch. Repeat.",
    image: photo(
      "gym.webp",
      "A gym with weight machines and big windows over the city",
    ),
  },
  {
    kind: "court",
    label: "Courts",
    example: "Hoop Yard",
    line: "Basketball, tennis, badminton. All count.",
    image: photo(
      "court-basketball.webp",
      "An empty indoor basketball court with a polished wooden floor",
    ),
  },
];

type HeroSlide = { kind: VenueKind; image: Photo };

export const venueByKind = (kind: VenueKind) =>
  venues.find((venue) => venue.kind === kind) ?? venues[0];

const slide = (kind: VenueKind, file: PhotoFile, alt: string): HeroSlide => ({
  kind,
  image: photo(file, alt),
});

/** Photos the hero cycles through: each place first, then more of each. */
export const heroSlides: readonly HeroSlide[] = [
  ...venues.map(({ kind, image }) => ({ kind, image })),
  slide(
    "cafe",
    "cafe-warm.webp",
    "A warmly lit café with wooden beams, lamps and wooden tables",
  ),
  slide(
    "pickleball",
    "pickleball-courts.webp",
    "Rows of blue pickleball courts seen from above",
  ),
  slide(
    "turf",
    "turf-futsal.webp",
    "A caged futsal pitch between trees and city towers",
  ),
  slide(
    "snooker",
    "snooker-indoor.webp",
    "A green snooker table in a quiet indoor room",
  ),
  slide(
    "cafe",
    "cafe-latte.webp",
    "A latte with leaf foam art on a wooden tray",
  ),
  slide(
    "gym",
    "gym-cardio.webp",
    "Treadmills and cross trainers lined up in a gym",
  ),
  slide(
    "bowling",
    "bowling-balls.webp",
    "Green, red and purple bowling balls lined up on a ball return",
  ),
  slide(
    "court",
    "court-tennis.webp",
    "A blue tennis court scattered with tennis balls",
  ),
  slide(
    "cafe",
    "cafe-dessert.webp",
    "Iced coffees and a brownie sundae on a café table",
  ),
  slide(
    "pickleball",
    "pickleball-balls.webp",
    "Bright yellow pickleballs on a court",
  ),
  slide(
    "court",
    "court-outdoor.webp",
    "An outdoor basketball court with a hoop against green shrubs",
  ),
  slide(
    "cafe",
    "cafe-modern.webp",
    "A modern café with dark wooden tables and warm ceiling lights",
  ),
  slide(
    "cafe",
    "cafe-lights.webp",
    "Woven bamboo pendant lights glowing over a café",
  ),
];

export const heroContent = {
  titleLines: ["Every real visit", "counts."],
  description:
    "A free passport for your city. Visit, scan on WhatsApp, get your monthly Notch Card. No app.",
  sampleNote: "Example",
  /** Chips under the button: the loop in three words. */
  steps: [
    { icon: "scan", title: "Scan", body: "At the counter" },
    { icon: "visit", title: "Visit", body: "New places" },
    { icon: "collect", title: "Collect", body: "Your Notch Card" },
  ],
} as const;

export const steps = [
  {
    label: ["Scan", "QR code"],
    body: "Point your camera at the QR on the counter phone. No app, no sign-up.",
  },
  {
    label: ["Send", "message"],
    body: "WhatsApp opens with your message already typed. Press send and you are checked in.",
  },
  {
    label: ["Get", "Notched"],
    body: "Your proof comes back in seconds and the visit is saved to your passport.",
  },
] as const;

export const howItWorksContent = {
  kicker: "How it works",
  titleLines: ["Your visit,", " Just a message away."],
  description:
    "Scan the QR at the venue and send a quick message on WhatsApp to get your Notch.",
  cta: "Learn more for customers",
  pickPlace: "Try it at",
  tryIt: "Try it",
} as const;

/** Labels in the WhatsApp demo screen. */
export const chatContent = {
  status: "online",
  today: "Today",
  placeholder: "Message",
  replyButtons: ["My Notchs", "What's next"],
} as const;

/** Labels for the hero's venue stats board. */
export const heroBoardContent = {
  label: "Places you can get Notched",
  visits: "Visits this month",
  rating: "Rating",
  lastNotch: "Last Notch",
} as const;

type HeroStats = {
  kind: VenueKind;
  visits: number;
  /** Change on last month, in percent. */
  visitsChange: number;
  rating: number;
  ratingChange: number;
  notch: number;
  /** Visits per week over the last 12 weeks, for the sparkline. */
  trend: readonly number[];
};

/**
 * Example numbers for the hero board, one set per venue. They are not real
 * data: the board always shows them with the "Example" label.
 */
export const heroStats: readonly HeroStats[] = [
  {
    kind: "cafe",
    visits: 1284,
    visitsChange: 12.4,
    rating: 4.8,
    ratingChange: 0.1,
    notch: 145,
    trend: [180, 195, 210, 204, 232, 246, 238, 262, 280, 274, 301, 322],
  },
  {
    kind: "cricket",
    visits: 864,
    visitsChange: 21.7,
    rating: 4.6,
    ratingChange: 0.2,
    notch: 88,
    trend: [110, 98, 126, 140, 132, 158, 171, 166, 190, 205, 198, 226],
  },
  {
    kind: "turf",
    visits: 1912,
    visitsChange: 9.3,
    rating: 4.7,
    ratingChange: 0,
    notch: 231,
    trend: [390, 402, 385, 420, 436, 428, 445, 462, 450, 471, 480, 494],
  },
  {
    kind: "pickleball",
    visits: 742,
    visitsChange: 34.8,
    rating: 4.9,
    ratingChange: 0.1,
    notch: 64,
    trend: [60, 72, 85, 81, 104, 118, 126, 140, 151, 166, 172, 190],
  },
  {
    kind: "snooker",
    visits: 538,
    visitsChange: -3.2,
    rating: 4.5,
    ratingChange: -0.1,
    notch: 47,
    trend: [140, 136, 142, 131, 128, 135, 126, 130, 122, 127, 124, 121],
  },
  {
    kind: "bowling",
    visits: 1046,
    visitsChange: 6.8,
    rating: 4.7,
    ratingChange: 0.1,
    notch: 112,
    trend: [220, 214, 236, 228, 240, 252, 247, 258, 250, 266, 261, 272],
  },
  {
    kind: "gym",
    visits: 2367,
    visitsChange: 15.9,
    rating: 4.8,
    ratingChange: 0.2,
    notch: 309,
    trend: [420, 446, 431, 468, 492, 485, 510, 534, 528, 556, 571, 598],
  },
  {
    kind: "court",
    visits: 693,
    visitsChange: 18.2,
    rating: 4.6,
    ratingChange: 0,
    notch: 73,
    trend: [118, 124, 131, 127, 142, 150, 146, 158, 166, 161, 172, 184],
  },
];

/** Sample proof shown in the hero card and the WhatsApp demo. */
export const sampleProof = {
  code: "K7Q-29F",
  notch: "Notch #0145",
  time: "18:42",
  title: "Notched.",
  message: (venue: string) => `Notch me at ${venue} · ${sampleProof.code}`,
} as const;

export const placesContent = {
  kicker: "Explore by vibe",
  title: "Find your kind of place.",
  description:
    "Cafés, turfs, courts and game nights. The spots you already go to, where every visit you prove adds to your Notch count.",
} as const;

export const collectContent = {
  kicker: "What you collect",
  title: "Status you earn, not buy.",
  description:
    "You already go out. Notchs turns every real visit into something you keep, show off and share.",
  example: "Example",
  items: [
    {
      kind: "count",
      title: "Notch count",
      body: "Every verified visit, counted month by month.",
      why: "Proof of where you actually go",
    },
    {
      kind: "rank",
      title: "City rank",
      body: "See where you stand in your city from your 3rd Notch.",
      why: "Become a known regular in your city",
      podium: [2, 1, 3],
    },
    {
      kind: "badges",
      title: "Badges",
      body: "First Notch, Café Hopper, Night Owl, Regular and more.",
      why: "Show the kind of person you are",
      badges: ["First Notch", "Night Owl", "Café Hopper"],
    },
    {
      kind: "card",
      title: "Notch Card",
      body: "Your month in one card, ready for your story.",
      why: "A month worth posting",
      month: "Your month",
    },
  ],
} as const;

export const saturdayContent = {
  kicker: "City Pulse",
  title: "What's happening around your city?",
  description:
    "One Saturday in Ahmedabad: tap a stop to fly there. Every pin is a place where a real visit becomes a Notch.",
  credit: "© OpenStreetMap contributors",
  /** Credit for the live map's tiles (OpenFreeMap requires all three). */
  liveCredit: "OpenFreeMap © OpenMapTiles © OpenStreetMap",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  cluster: (count: number) => `${count} places here, zoom in`,
  cta: "Notch it here",
  mapAlt:
    "Map of Ahmedabad with Notchs stops in Thaltej, Navrangpura, Satellite, Prahladnagar and Bodakdev",
} as const;

/** The API's kinds of place, as people say them. */
const placeKinds: Record<string, string> = {
  cafe: "Café",
  restaurant: "Restaurant",
  bar: "Bar",
  hotel: "Hotel",
  turf_gym: "Turf or gym",
  theatre: "Theatre",
};

/**
 * The City Pulse map once real places are live (from the API). Cafés are
 * highlighted and ranked; ranks are the API's, from real verified visits.
 * Visit counts are never shown.
 */
export const placeMapContent = {
  description: (city: string) =>
    `The places on Notchs in ${city}, with cafés ranked by real verified visits. Tap a pin to see one.`,
  descriptionUnranked: (city: string) =>
    `The places on Notchs in ${city}. Tap a pin to see one.`,
  mapAlt: (city: string) => `Map of ${city} with the places on Notchs`,
  kind: (category: string) => placeKinds[category] ?? "Place",
  newPlace: "New on Notchs",
  pinLabel: (name: string, kind: string, area: string, rank: number | null) =>
    `${name}, ${kind}, ${area}${rank ? `, ranked #${rank}` : ""}`,
  rankNote: (rank: number, city: string) =>
    `#${rank} café in ${city} by real visits in the last 30 days.`,
} as const;

/** Stops on the map. x and y are percentages across the map image. */
export const saturdayStops: readonly {
  time: string;
  kind: VenueKind;
  area: string;
  x: number;
  y: number;
}[] = [
  { time: "07:30", kind: "pickleball", area: "Thaltej", x: 40.11, y: 44 },
  { time: "10:30", kind: "cafe", area: "Navrangpura", x: 63.36, y: 51.73 },
  { time: "16:00", kind: "snooker", area: "Satellite", x: 47.12, y: 58.1 },
  { time: "19:00", kind: "cricket", area: "Prahladnagar", x: 40.38, y: 67 },
  { time: "22:00", kind: "bowling", area: "Bodakdev", x: 39.15, y: 49.69 },
];

/** Smaller dots for other places on the map, for a sense of the city. */
export const mapDots = [
  [48.75, 50.99],
  [52.3, 46.2],
  [56.8, 55.4],
  [44.6, 62.1],
  [60.1, 47.8],
  [36.9, 55.2],
  [66.4, 58.9],
  [70.8, 53.9],
  [54.2, 63.7],
  [42.8, 39.6],
  [58.6, 40.9],
  [49.9, 70.2],
  [34.2, 48.8],
  [62.7, 65.1],
] as const;

export const momentsContent = {
  kicker: "Real moments",
  title: "Go out. Notch it. Keep the memory.",
  description:
    "Your Notchs turn into stories worth posting. Tap the story to move through it.",
  next: "Next story",
  previous: "Previous story",
  stories: [
    {
      caption: "Scan at the counter",
      sticker: "Notched · Kahwa House",
      image: photo(
        "people-cafe-phone.webp",
        "A hand holding a phone next to a coffee at a café table",
      ),
    },
    {
      caption: "Bring the gang",
      sticker: "Notched · Riverside Turf",
      image: photo(
        "people-friends.webp",
        "Four friends laughing together outdoors",
      ),
    },
    {
      caption: "Post the moment",
      sticker: "Notch #0145",
      image: photo(
        "people-selfie-group.webp",
        "Three friends taking a selfie together on a phone",
      ),
    },
    {
      caption: "Make a whole Saturday of it",
      sticker: "Notched · Lane Nine",
      image: photo(
        "people-hangout.webp",
        "Friends hanging out and dancing in the evening sun",
      ),
    },
    {
      caption: "Share your Notch Card",
      sticker: "Your month · [N] Notchs",
      image: photo("people-selfie.webp", "Two friends smiling for a selfie"),
    },
    {
      caption: "See who's ahead",
      sticker: "#[N] in your city",
      image: photo(
        "people-table-phones.webp",
        "A group of friends at a table looking at their phones",
      ),
    },
  ],
} as const;

export const venuesContent = {
  kicker: "For venues",
  title: "Know who comes back.",
  description:
    "A spare phone at your counter shows the code. You see first-timers and regulars, and reward the ones who keep coming back, without ever seeing a phone number.",
  points: [
    "First-timers and regulars, every week",
    "A Notch Card that rewards your regulars",
    "Totals only. Never phone numbers",
    "Free for your first months",
  ],
  cta: "Apply for your venue",
  /** Photo collage beside the pitch: one photo per kind of venue. */
  stackLabel: "Places that use Notchs",
  photos: [
    {
      label: "Cafés",
      icon: "cafe",
      image: photo(
        "cafe-lights.webp",
        "Woven bamboo pendant lights glowing over a café",
      ),
    },
    {
      label: "Courts",
      icon: "court",
      image: photo(
        "pickleball-courts.webp",
        "Rows of blue pickleball courts seen from above",
      ),
    },
    {
      label: "Snooker",
      icon: "snooker",
      image: photo(
        "snooker-indoor.webp",
        "A green snooker table in a quiet indoor room",
      ),
    },
  ],
} as const;

export const faqContent = {
  kicker: "FAQ",
  title: "Good questions.",
  items: [
    {
      q: "Do I need to download an app?",
      a: "No. You scan the QR with your phone camera and send one WhatsApp message. Your passport opens in the browser.",
    },
    {
      q: "Is it free?",
      a: "Yes. Notchs is free for you, forever. Venues pay a monthly fee.",
    },
    {
      q: "Who can see my Notchs?",
      a: "Your profile is private by default. You choose what to share. Venues only see totals, never your phone number.",
    },
    {
      q: "Why can't I just Notch from home?",
      a: "The code on the counter phone changes every 30 seconds. You have to be there to scan it.",
    },
    {
      q: "Which cities is Notchs in?",
      a: "Ahmedabad, for now, at places with a Notchs counter phone. We're adding cities one at a time.",
    },
    {
      q: "Can I ask for Notchs in my city?",
      a: `Yes. Pick your city from the list at the top of the page and tap "Ask for Notchs", or email ${siteConfig.contactEmail}.`,
    },
    {
      q: "How can a venue join?",
      a: "Apply from the venue page. The Notchs team checks every venue, then emails a link to set your password. Your first months are free.",
    },
  ],
} as const;

export const closingContent = {
  title: "Your city is getting ranked.",
  description: "Don't stay unnotched.",
} as const;

export const accessDialogContent = {
  title: "Scan to Notch",
  description:
    "This is what you'll see at every Notchs counter. Scan, send, done.",
  note: "Example code. The real one is on the counter phone at each place.",
  close: "Close",
  start: "Get your passport",
} as const;

const title = `${siteConfig.name} · Ahmedabad's real-life leaderboard`;
/** Search-result text (120–155 characters); the visible hero copy stays as it is. */
const description =
  "Scan the QR at the counter, send one WhatsApp message, get Notched. Ahmedabad's real-life leaderboard, ranked by the places you actually go.";

export const landingMetadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: routes.home },
  openGraph: { ...openGraphBase, url: routes.home, title, description },
};

export const footerContent = {
  rights: "All rights reserved.",
  socialLabel: "Notchs on social media",
  columns: [
    {
      title: "Notchs",
      links: [
        { label: "About", href: routes.about },
        { label: "Mission", href: routes.mission },
        { label: "Contact", href: routes.contact },
      ],
    },
    {
      title: "Use Notchs",
      links: [
        { label: "For customers", href: routes.customers },
        { label: "For venues", href: routes.venues },
      ],
    },
    {
      title: "Business",
      links: [
        { label: "Venue log in", href: routes.venueLogin },
        {
          label: "Apply for your venue",
          href: `${routes.venueLogin}?view=apply`,
        },
      ],
    },
  ],
} as const;

/** Right under the hero: sends each visitor to their own page. */
export const audienceContent = {
  heading: "Who is Notchs for?",
  cards: [
    {
      kicker: "For customers",
      title: "Prove where you go. Get ranked.",
      body: "Scan at the counter, send one WhatsApp message, and every real visit counts.",
      cta: "How it works for you",
      href: routes.customers,
      ink: true,
    },
    {
      kicker: "For venues",
      title: "Know who comes back.",
      body: "Pay for customers, not clicks. See first-timers and regulars, with zero work for your staff.",
      cta: "How it works for venues",
      href: routes.venues,
      ink: false,
    },
  ],
} as const;
