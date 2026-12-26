import {
  activityByRange,
  AVERAGE_BILL,
  discoveryByRange,
  soFarVisits,
  trial,
} from "../mock/shared.dummydata";
import { analyticsDummyData } from "../mock/analytics.dummydata";
import { billingDummyData } from "../mock/billing.dummydata";
import { complaintsDummyData } from "../mock/complaints.dummydata";
import {
  counterDummyData,
  offlineDeviceOverrides,
} from "../mock/counter.dummydata";
import {
  atRiskCount,
  customersDummyData,
  regularsCount,
} from "../mock/customers.dummydata";
import { discoverDummyData } from "../mock/discover.dummydata";
import {
  overviewDummyData,
  venueOffDummyData,
} from "../mock/overview.dummydata";
import { revenueDummyData } from "../mock/revenue.dummydata";
import {
  exampleCodes,
  redemptions,
  rewards,
  rewardsSummaryDummyData,
  WAITING_CODE_MS,
} from "../mock/rewards.dummydata";
import {
  applyRequestScenario,
  getScenario,
  NOTCHS_OFF,
  setScenario,
  type ScenarioPage,
} from "../mock/scenario";
import { sessionDummyData } from "../mock/session.dummydata";
import { settingsDummyData } from "../mock/settings.dummydata";
import { teamDummyData } from "../mock/team.dummydata";
import { venueProfileDummyData } from "../mock/venue-profile.dummydata";
import {
  foundingVenueDummyData,
  notchCardDummyData,
  visitFunnelByRange,
  visitInsights,
  visitLog,
} from "../mock/visits.dummydata";
import type {
  DateRangeKey,
  DiscoveryStats,
  PlanChoice,
  Redemption,
  RedemptionStatus,
  RewardSuggestion,
} from "../types";
import type { VenueDataProvider } from "./venue-data.provider";

/** Deep copy, so screens can never change the stored example data. */
const copy = <T>(value: T): T => structuredClone(value);
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

/**
 * In-memory stand-in for the backend. Writes last until the page reloads,
 * so every action on screen behaves as it will with the API.
 */
const store = {
  session: copy(sessionDummyData),
  rewards: copy(rewards),
  accessRequestedAt: null as string | null,
  redemptions: copy(redemptions).map((row) =>
    row.status === "waiting"
      ? {
          ...row,
          expiresAt: new Date(Date.now() + WAITING_CODE_MS).toISOString(),
        }
      : row,
  ),
  revenue: copy(revenueDummyData),
  complaints: copy(complaintsDummyData),
  plan: null as PlanChoice | null,
  counter: copy(counterDummyData),
  counterRemoved: false,
  venueProfile: copy(venueProfileDummyData),
  team: copy(teamDummyData),
  settings: copy(settingsDummyData),
};

/** Runs the request scenario for a page, then returns a private copy. */
async function respond<T>(page: ScenarioPage, build: () => T): Promise<T> {
  await applyRequestScenario(page);
  return copy(build());
}

const discoveryFor = (range: DateRangeKey): DiscoveryStats => ({
  ...discoveryByRange[range],
});

const isOff = () => getScenario("overview") === NOTCHS_OFF;

/** A waiting code nobody entered in time has expired, as on the server. */
function currentRedemptions(): Redemption[] {
  return store.redemptions.map((row) =>
    row.status === "waiting" && Date.parse(row.expiresAt) <= Date.now()
      ? { ...row, status: "expired" }
      : row,
  );
}

const waitingRedemption = () =>
  currentRedemptions().find((row) => row.status === "waiting");

function settleRedemption(
  id: string,
  status: RedemptionStatus,
  rejectReason: Redemption["rejectReason"] = null,
) {
  const row = store.redemptions.find((item) => item.id === id);
  if (row) Object.assign(row, { status, rejectReason });
}

/** A suggestion as the API stores it: waiting for the Notchs team. */
const suggested = (suggestion: RewardSuggestion) => ({
  name: /^free /i.test(suggestion.name)
    ? suggestion.name
    : `Free ${suggestion.name}`,
  points: suggestion.points,
  visitsNeeded: Math.ceil(suggestion.points / 10),
  cost: suggestion.cost,
  dailyLimit: suggestion.dailyLimit,
  note: suggestion.note,
  status: "pending" as const,
  on: false,
  sentAt: new Date().toISOString(),
  reviewNote: "",
});

/** Today's nine notches, as listed in the visit log. */
const TODAY = { notches: 9, newCustomers: 3 };

export const mockProvider: VenueDataProvider = {
  getSession: () =>
    Promise.resolve({
      ...copy(store.session),
      account: {
        active: !isOff(),
        trial: isOff() ? null : trial,
        soFar: { visits: soFarVisits, sales: soFarVisits * AVERAGE_BILL },
        hasNewCard: true,
      },
      waitingCodes: waitingRedemption() ? 1 : 0,
    }),
  async logOut() {},
  async markNotificationsRead() {
    store.session.notifications.forEach((item) => (item.read = true));
  },

  getOverview: (range) =>
    respond("overview", () => {
      const scenario = getScenario("overview");
      const waiting = waitingRedemption();
      return {
        ...overviewDummyData,
        stage: isOff()
          ? ("off" as const)
          : scenario === "First days"
            ? ("firstDays" as const)
            : ("live" as const),
        activity: activityByRange[range],
        today: {
          ...TODAY,
          rewardsGiven: store.redemptions.filter(
            (row) => row.status === "given",
          ).length,
          waiting: waiting
            ? {
                guestId: waiting.guestId,
                item: waiting.item,
                expiresAt: waiting.expiresAt,
              }
            : null,
        },
        off: isOff() ? venueOffDummyData : undefined,
        counter: {
          ...overviewDummyData.counter,
          online: scenario !== "Counter off",
        },
      };
    }),

  getCustomers: (range) =>
    respond("customers", () => {
      const activity = activityByRange[range];
      const newGuests = sum(activity.newVisitors);
      const isEmpty = getScenario("customers") === "Empty";
      return {
        ...customersDummyData,
        customers: isEmpty ? [] : customersDummyData.customers,
        summary: {
          guests: isEmpty ? 0 : activity.uniqueGuests,
          newGuests: isEmpty ? 0 : newGuests,
          returning: isEmpty ? 0 : activity.uniqueGuests - newGuests,
          regulars: isEmpty ? 0 : regularsCount,
          atRisk: isEmpty ? 0 : atRiskCount,
        },
      };
    }),

  getVisits: (range) =>
    respond("visits", () => ({
      funnel: visitFunnelByRange[range],
      visits: visitLog,
      // Weeks and hours are only worked out for the month.
      insights: range === "month" ? visitInsights : undefined,
    })),
  async reportVisit() {},
  getNotchCard: () =>
    respond("visits", () => ({
      ...notchCardDummyData,
      ready: getScenario("visits") !== "Card not ready",
    })),
  getFoundingVenue: () => respond("visits", () => foundingVenueDummyData),

  getAnalytics: (range) =>
    respond("analytics", () => ({
      ...analyticsDummyData,
      activity: activityByRange[range],
      discovery: discoveryFor(range),
    })),

  getRevenue: () => respond("revenue", () => store.revenue),
  async saveSales(averageBill, totalSales) {
    Object.assign(store.revenue, { averageBill, totalSales });
  },

  getDiscover: () =>
    respond("discover", () => ({
      ...discoverDummyData,
      mapAvailable: getScenario("discover") !== "Map error",
    })),

  getRewards: () =>
    respond("rewards", () => ({
      ...rewardsSummaryDummyData,
      enabled: getScenario("rewards") !== "Not available yet",
      accessRequestedAt: store.accessRequestedAt,
      rewards: store.rewards,
    })),
  async setRewardOn(id, on) {
    const reward = store.rewards.find((row) => row.id === id);
    if (reward) {
      Object.assign(reward, { on, switchedAt: new Date().toISOString() });
    }
  },
  async suggestReward(suggestion) {
    store.rewards.unshift({
      ...suggested(suggestion),
      id: `RWD-EXAMPLE${store.rewards.length + 1}`,
      given: 0,
      switchedAt: null,
    });
  },
  async sendRewardAgain(id, suggestion) {
    const index = store.rewards.findIndex((row) => row.id === id);
    if (index < 0) return;
    const [reward] = store.rewards.splice(index, 1);
    store.rewards.unshift({ ...reward, ...suggested(suggestion) });
  },
  async requestRewardsAccess() {
    store.accessRequestedAt ??= new Date().toISOString();
  },

  getRedemptions: () =>
    respond("verify", () => ({
      redemptions: currentRedemptions(),
      waitingCount: waitingRedemption() ? 1 : 0,
      exampleCodes,
    })),
  async checkCode(code) {
    const redemption = currentRedemptions().find((row) => row.code === code);
    if (redemption?.status === "waiting") {
      return { result: "valid", redemption: copy(redemption) };
    }
    if (redemption?.status === "expired") {
      return { result: "expired", redemption: copy(redemption) };
    }
    return { result: "unknown" };
  },
  async confirmRedemption(id) {
    settleRedemption(id, "given");
  },
  async rejectRedemption(id, reason) {
    settleRedemption(id, "rejected", reason);
  },

  getComplaints: () => respond("complaints", () => store.complaints),
  async submitComplaint(input) {
    const { complaints } = store.complaints;
    const text = input.text.trim();
    complaints.unshift({
      id: `C-${103 + complaints.length}`,
      type: input.type,
      dateLabel: "Just now",
      urgent: input.urgent,
      status: "Submitted",
      title: text.length > 90 ? `${text.slice(0, 90)}…` : text,
      reply: null,
    });
  },

  getCounter: () =>
    respond("counter", () => {
      const scenario = getScenario("counter");
      if (scenario === "Offline") {
        return {
          ...store.counter,
          device: { ...store.counter.device, ...offlineDeviceOverrides },
        };
      }
      if (scenario === "Not paired" || store.counterRemoved) {
        return {
          ...store.counter,
          device: { ...store.counter.device, status: "none" as const },
        };
      }
      return store.counter;
    }),
  async renameCounter(name) {
    store.counter.device.name = name;
  },
  async pairCounter() {
    store.counterRemoved = false;
    return {
      url: "Example pairing link",
      expiresAt: new Date(Date.now() + 10 * 60_000).toISOString(),
      example: true,
    };
  },
  async removeCounter() {
    store.counterRemoved = true;
  },

  getVenueProfile: () => respond("venue-page", () => store.venueProfile),
  async saveVenueProfile(profile) {
    store.venueProfile.profile = copy(profile);
  },

  getTeam: () =>
    respond("team", () => ({
      ...store.team,
      enabled: getScenario("team") !== "Not available yet",
    })),
  async inviteMember(email, role) {
    store.team.members.push({
      id: `m${store.team.members.length + 1}-${email}`,
      name: email.split("@")[0],
      email,
      role,
      status: "Invited",
      lastActive: "Invite sent today",
      isYou: false,
    });
  },
  async removeMember(id) {
    store.team.members = store.team.members.filter((row) => row.id !== id);
  },

  getBilling: () =>
    respond("billing", () => {
      const scenario = getScenario("billing");
      const state =
        scenario === "Paying"
          ? ("paying" as const)
          : scenario === "Payment failed"
            ? ("failed" as const)
            : billingDummyData.state;
      return {
        ...billingDummyData,
        state,
        offer: billingDummyData.offer && {
          ...billingDummyData.offer,
          chosen: store.plan,
        },
      };
    }),
  async choosePlan(plan) {
    store.plan = plan;
    // Picking a plan restarts Notchs where it was off.
    if (isOff() && plan !== "stop") setScenario("overview", "Normal");
  },

  getSettings: () => respond("settings", () => store.settings),
  async saveNotificationPreferences(preferences) {
    store.settings.preferences = copy(preferences);
  },
  async changePassword() {},
  async requestEmailChange() {},
  async confirmEmailChange() {},
  async requestVenueDeletion() {},
};
