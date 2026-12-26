import { adminConfig } from "./admin";
import { env } from "./env";
import { venueConfig, venueOrigin } from "./venue";

/**
 * The venue pages are on their own host (venues.notchs.com) on the live site,
 * so links to them from anywhere include it. Team builds (Netlify test links)
 * have no venue host, so there the pages live under /venue.
 */
const venueBase = env.siteAccess === "team" ? venueConfig.appPath : venueOrigin;

/**
 * A main-site page as a link that also works from the venue and admin hosts
 * (where "/privacy" would be a venue or admin path).
 */
const onMainSite = (path: string) =>
  env.siteAccess === "team" ? path : `${env.appUrl}${path}`;

/** Privacy and Terms, linkable from any host. */
export const legalRoutes = {
  privacy: onMainSite("/privacy"),
  terms: onMainSite("/terms"),
} as const;

/** Application route paths. Reference these instead of hard-coding strings. */
export const routes = {
  home: "/",
  /** The main site's homepage, for links from the venue host. */
  mainSite: env.siteAccess === "team" ? "/" : env.appUrl,
  forbidden: "/403",
  /**
   * Marketing pages. Not built yet: don't link them from public pages until
   * they exist and the team agrees they go live.
   */
  about: "/about",
  customers: "/customers",
  /** For venue owners; not the venue login or dashboard (venueLogin, venueHome). */
  venues: "/venues",
  mission: "/mission",
  contact: "/contact",
  privacy: "/privacy",
  terms: "/terms",
  login: "/login",
  loginVerify: "/login/verify",
  /** The customer's passport, after logging in. Private: never link it from public pages. */
  passport: "/passport",
  passportNotchs: "/passport/notchs",
  /** Claim a missed Notch with a bill photo. */
  passportClaim: "/passport/notchs/claim",
  /** City rank (City XP). The path keeps its first name. */
  passportLeaderboard: "/passport/leaderboard",
  passportRewards: "/passport/rewards",
  /** One place's page: `${passportPlaces}/<id>`. */
  passportPlaces: "/passport/places",
  passportNotifications: "/passport/notifications",
  passportProfile: "/passport/profile",
  venueLogin: `${venueBase}/login`,
  venueSetPassword: `${venueBase}/set-password`,
  /** The venue homepage: the dashboard overview. */
  venueHome: env.siteAccess === "team" ? venueBase : `${venueBase}/`,
  /** Team builds only; a 404 on the live site. */
  teamLogin: "/team-login",
  teamLoginSession: "/team-login/session",
  /** Team builds only: the All pages hub. */
  teamHub: "/team",
} as const;

/**
 * Venue dashboard paths, used only inside the dashboard. On the live site they
 * are as seen on the venue host (venues.notchs.com/customers). Private: never
 * link them from public pages.
 */
const dashboardBase = env.siteAccess === "team" ? venueConfig.appPath : "";

export const venueRoutes = {
  overview: dashboardBase || "/",
  visits: `${dashboardBase}/visits`,
  notchCard: `${dashboardBase}/visits/card`,
  foundingVenue: `${dashboardBase}/visits/founding`,
  discover: `${dashboardBase}/discover`,
  rewards: `${dashboardBase}/rewards`,
  /** Counter staff enter a customer's 4-digit reward code here. */
  verify: `${dashboardBase}/verify`,
  revenue: `${dashboardBase}/revenue`,
  complaints: `${dashboardBase}/complaints`,
  /** Phones only: every page that isn't in the tab bar. */
  more: `${dashboardBase}/more`,
  counter: `${dashboardBase}/counter`,
  counterSigns: `${dashboardBase}/counter/signs`,
  billing: `${dashboardBase}/billing`,
  profile: `${dashboardBase}/profile`,
  content: `${dashboardBase}/content`,
  team: `${dashboardBase}/team`,
  settings: `${dashboardBase}/settings`,
  /** The counter phone's screen (opened on the phone, not in the dashboard). */
  display: `${dashboardBase}/display`,
} as const;

/**
 * Admin panel paths. On the live site they are as seen on the admin host
 * (admin.notchs.com): the proxy maps them onto the pages in src/app/admin, so
 * links never include "/admin". Team builds (Netlify test links) have no admin
 * host, so there the panel lives under /admin.
 */
const adminBase = env.siteAccess === "team" ? adminConfig.appPath : "";

export const adminRoutes = {
  dashboard: adminBase || "/",
  applications: `${adminBase}/applications`,
  claims: `${adminBase}/claims`,
  rewards: `${adminBase}/rewards`,
  /** Every reward claim customers made, view only. */
  redemptions: `${adminBase}/redemptions`,
  venues: `${adminBase}/venues`,
  customers: `${adminBase}/customers`,
  notchs: `${adminBase}/notchs`,
  auditLog: `${adminBase}/audit-log`,
  /** System management, for the Admin role only: opened from the top right menu. */
  team: `${adminBase}/users`,
  roles: `${adminBase}/roles`,
  system: `${adminBase}/system`,
  /** The logged-in admin's own details; opened from the top right menu. */
  profile: `${adminBase}/profile`,
  login: `${adminBase}/login`,
  setPassword: `${adminBase}/set-password`,
} as const;

/** One venue's admin page, by its VEN-... code. */
export const adminVenueRoute = (code: string) =>
  `${adminRoutes.venues}/${encodeURIComponent(code)}`;

/** The admin Customers list, searched by handle. */
export const adminCustomerSearchRoute = (handle: string) =>
  `${adminRoutes.customers}?q=${encodeURIComponent(handle)}`;
