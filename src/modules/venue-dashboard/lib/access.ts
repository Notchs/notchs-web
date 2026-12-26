import { venueRoutes } from "@/config/routes";
import { venueConfig } from "@/config/venue";
import type { PermissionAction } from "@/shared/types/permissions";

import { venueMenuItems, venueNavItems, type VenuePageKey } from "../content";

/** A tick of the login's role, as in `can("rewards", "edit")`. */
type Tick = readonly [module: string, action: PermissionAction];

type VenuePageAccess = {
  title: VenuePageKey;
  /** What opens the page. Null: every login can open it. */
  needs: Tick | null;
};

const insights: Tick = ["insights", "view"];
const counterPhone: Tick = ["counter_phone", "view"];

/** Every page of the dashboard; a new route doesn't compile without its line. */
const pages: Record<
  Exclude<keyof typeof venueRoutes, "display">,
  VenuePageAccess
> = {
  overview: { title: "overview", needs: insights },
  visits: { title: "visits", needs: insights },
  notchCard: { title: "notchCard", needs: insights },
  foundingVenue: { title: "foundingVenue", needs: insights },
  revenue: { title: "revenue", needs: insights },
  discover: { title: "discover", needs: insights },
  rewards: { title: "rewards", needs: ["rewards", "view"] },
  verify: { title: "verify", needs: ["redemptions", "view"] },
  counter: { title: "counter", needs: counterPhone },
  counterSigns: { title: "counter", needs: counterPhone },
  billing: { title: "billing", needs: ["billing", "view"] },
  profile: { title: "profile", needs: ["profile", "view"] },
  // Only a form, so it is of no use without being able to save it.
  content: { title: "content", needs: ["profile", "edit"] },
  // The API has no module for these two yet.
  complaints: { title: "complaints", needs: null },
  team: { title: "team", needs: null },
  // Account: a venue can always reach its own login.
  settings: { title: "settings", needs: null },
  more: { title: "more", needs: null },
};

/** "/venue/visits" -> "/visits"; other paths unchanged. */
export function withoutAppPath(path: string) {
  const { appPath } = venueConfig;
  return path === appPath || path.startsWith(`${appPath}/`)
    ? path.slice(appPath.length) || "/"
    : path;
}

const pagesByPath = new Map(
  Object.entries(pages).map(([key, page]) => [
    withoutAppPath(venueRoutes[key as keyof typeof pages]),
    page,
  ]),
);

/** The page at a path or link; undefined for anything outside the dashboard. */
export const venuePageAt = (path: string) =>
  pagesByPath.get(withoutAppPath(path));

/**
 * The first page in the menu that the login's ticks open, for one that can't
 * see Overview. Undefined when they open none: then only Account is left.
 */
export const firstPage = (canOpen: (href: string) => boolean) =>
  [...venueNavItems, ...venueMenuItems].find(
    ({ href }) => venuePageAt(href)?.needs && canOpen(href),
  )?.href;
