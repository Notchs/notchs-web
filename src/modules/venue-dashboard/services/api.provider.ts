import { ApiError } from "@/shared/lib/api-client";
import { watchRefusals } from "@/shared/lib/refusals";
import { sessionRequest } from "@/shared/lib/session";
import type { ApiSuccess } from "@/shared/types/api";
import type { ApiVenueProfile } from "@/shared/types/venue-profile";

import {
  toBilling,
  toCounter,
  toCustomers,
  toPairingLink,
  toOverview,
  toSession,
  toVenueProfile,
  toVenueProfileBody,
  toVisits,
  type ApiCounter,
  type ApiGuests,
  type ApiOverview,
  type ApiScans,
  type ApiVenueBilling,
  type ApiVenueMe,
} from "./api-mappers";
import { SHOWS_EXAMPLES } from "./config";
import {
  toCodeCheck,
  toRedemptions,
  toRewardBody,
  toRewards,
  type ApiCodeCheck,
  type ApiVenueRedemptions,
  type ApiVenueRewards,
} from "./reward-mappers";
import { mockProvider } from "./mock.provider";
import { notLive } from "./not-live";
import type { VenueDataProvider } from "./venue-data.provider";

/**
 * A screen the API can't serve yet: on team test links and local dev it shows
 * the example data (each screen labels it "Example"); on the live site a real
 * venue sees "Opens soon". Example data never reaches a real venue.
 */
const exampleOr = <K extends keyof VenueDataProvider>(
  key: K,
  what: string,
): VenueDataProvider[K] =>
  (SHOWS_EXAMPLES ? mockProvider[key] : notLive(what)) as VenueDataProvider[K];

/** The areas offered by the last profile load, to turn a picked name into its id. */
let areaOptions: { id: string; name: string }[] = [];

/**
 * Real backend, used when VENUE_DATA_MODE is "api". Screens the API can't
 * serve yet reject with NotLiveError and show "Opens soon"; none of them
 * falls back to example data.
 */
// Renews the owner's login when a call needs it (src/shared/lib/session.ts).
const watched = watchRefusals(sessionRequest("venue"), [
  "venue.permission_denied",
]);
const { request } = watched;
/** The Notchs team can change what a login may do while a page is open. */
export const { isRefused, onRefused } = watched;

async function get<T>(path: string, query?: Record<string, string>) {
  const response = await request<ApiSuccess<T>>(path, { query });
  if (response.data === undefined) throw new Error(`No data from ${path}`);
  return response.data;
}

async function post<T>(path: string, body?: unknown) {
  const response = await request<ApiSuccess<T>>(path, { method: "POST", body });
  if (response.data === undefined) throw new Error(`No data from ${path}`);
  return response.data;
}

async function send(path: string, method: string, body?: unknown) {
  await request<ApiSuccess<unknown>>(path, { method, body });
}

const rewardPath = (code: string) =>
  `/venue/rewards/${encodeURIComponent(code)}`;
const redemptionPath = (code: string) =>
  `/venue/redemptions/${encodeURIComponent(code)}`;

export const apiProvider: VenueDataProvider = {
  getSession: async () => toSession(await get<ApiVenueMe>("/venue/me")),
  logOut: () => send("/auth/venue/logout", "POST"),
  // No notifications yet: the list is always empty.
  markNotificationsRead: async () => {},

  getOverview: async (range) =>
    toOverview(await get<ApiOverview>("/venue/insights/overview", { range })),
  getCustomers: async () =>
    toCustomers(await get<ApiGuests>("/venue/insights/guests")),
  getVisits: async (range) =>
    toVisits(await get<ApiScans>("/venue/insights/scans", { range })),
  reportVisit: notLive("Reporting a visit"),
  getNotchCard: exampleOr("getNotchCard", "The Notch Card"),
  getFoundingVenue: exampleOr("getFoundingVenue", "Founding venue"),
  getAnalytics: exampleOr("getAnalytics", "Analytics"),
  getRevenue: exampleOr("getRevenue", "Revenue"),
  saveSales: exampleOr("saveSales", "Revenue"),

  getDiscover: exampleOr("getDiscover", "Discover"),

  getRewards: async () =>
    toRewards(await get<ApiVenueRewards>("/venue/rewards")),
  setRewardOn: (id, on) => send(rewardPath(id), "PATCH", { is_on: on }),
  suggestReward: (suggestion) =>
    send("/venue/rewards", "POST", toRewardBody(suggestion)),
  sendRewardAgain: (id, suggestion) =>
    send(`${rewardPath(id)}/send-again`, "POST", toRewardBody(suggestion)),
  requestRewardsAccess: () => send("/venue/rewards/access-request", "POST"),

  getRedemptions: async () =>
    toRedemptions(await get<ApiVenueRedemptions>("/venue/redemptions")),
  checkCode: async (code) =>
    toCodeCheck(await post<ApiCodeCheck>("/venue/redemptions/check", { code })),
  // Giving twice is safe: the API answers the second time as the first.
  confirmRedemption: (id) => send(`${redemptionPath(id)}/give`, "POST"),
  rejectRedemption: (id, reason) =>
    send(`${redemptionPath(id)}/reject`, "POST", { reason }),

  getComplaints: exampleOr("getComplaints", "Complaints"),
  submitComplaint: exampleOr("submitComplaint", "Complaints"),

  getCounter: async (withNumbers) => {
    const counter = await get<ApiCounter>("/venue/counter").catch(
      (error: unknown) => {
        // No counter until the first pairing link is made.
        if (error instanceof ApiError && error.status === 404) return null;
        throw error;
      },
    );
    // Without a phone the page shows only how to pair one: no numbers needed.
    const overview =
      counter?.paired && withNumbers
        ? await get<ApiOverview>("/venue/insights/overview", { range: "7d" })
        : null;
    return toCounter(counter, overview);
  },
  renameCounter: (name) =>
    send("/venue/counter", "PATCH", { counter_name: name }),
  pairCounter: async () =>
    toPairingLink(
      await post<{ url: string; expires_at: string }>(
        "/venue/counter/pairing-link",
      ),
    ),
  removeCounter: () => send("/venue/counter", "DELETE"),

  getVenueProfile: async () => {
    const profile = await get<ApiVenueProfile>("/venue/profile");
    areaOptions = profile.area_options;
    return toVenueProfile(profile);
  },
  saveVenueProfile: (profile) =>
    send("/venue/profile", "PATCH", toVenueProfileBody(profile, areaOptions)),

  // One login per place (team decision): no team to ask the API for.
  getTeam: async () => ({ enabled: false, members: [], permissions: [] }),
  inviteMember: notLive("Team"),
  removeMember: notLive("Team"),

  getBilling: async () =>
    toBilling(await get<ApiVenueBilling>("/venue/billing")),
  choosePlan: notLive("Choosing a plan"),

  // Nothing here comes from the API yet; the login's email is in the session.
  getSettings: async () => ({
    supportEmail: "",
    supportHours: "",
    preferences: null,
  }),
  saveNotificationPreferences: notLive("Settings"),
  changePassword: (current, next) =>
    send("/venue/auth/change-password", "POST", {
      current_password: current,
      new_password: next,
    }),
  requestEmailChange: (email, password) =>
    send("/venue/me/email/send-code", "POST", {
      new_email: email,
      current_password: password,
    }),
  confirmEmailChange: (code) =>
    send("/venue/me/email/verify", "POST", { code }),
  requestVenueDeletion: notLive("Deleting the venue"),
};
