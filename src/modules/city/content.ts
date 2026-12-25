import { siteConfig } from "@/config/site";

export const cityContent = {
  title: "See places near you",
  /** Once a city is open. */
  opened: (city: string) => `Places in ${city}`,
  locate: "Use my location",
  locating: "Finding your city…",
  choose: "Choose my city",
  change: (city: string) => `${city}, change city`,
  list: "Choose your city",
  retry: "Try again",
  /** Why the list opened by itself after "Use my location". */
  notes: {
    far: {
      title: "We're not in your city yet",
      body: "These are the cities we're in now.",
    },
    denied: {
      title: "No problem",
      body: "Pick your city from the list instead.",
    },
    failed: {
      title: "We couldn't find your location",
      body: "Try again, or pick your city from the list.",
    },
  },
  ask: "Not here? Ask for Notchs in your city",
} as const;

/** Email link that asks the team to bring Notchs to a city (no API for this yet). */
export const requestCityHref = `mailto:${siteConfig.contactEmail}?subject=${encodeURIComponent("Bring Notchs to my city")}`;
