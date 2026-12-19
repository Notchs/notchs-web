import type { OverviewResponse, VenueOff } from "../types";
import {
  AVERAGE_BILL,
  GUESTS_WITH_POINTS,
  MOCK_NOW,
  november,
  POINTS_HELD,
  standing,
} from "./shared.dummydata";
import { visitLog } from "./visits.dummydata";

export const CLOSE_TO_REWARD = 23;

export const overviewDummyData: Omit<
  OverviewResponse,
  "activity" | "stage" | "today"
> = {
  asOf: MOCK_NOW,
  counter: {
    online: true,
    lastHeartbeat: "2026-12-16T12:33:00+05:30",
    lastVerifiedVisit: "2026-12-16T12:31:40+05:30",
    batteryPercent: 82,
  },
  recentVisits: visitLog.filter((visit) => visit.reward !== "claimed"),
  standing,
  rewards: { given: november.rewardsGiven, pointsSpent: november.pointsSpent },
  sales: {
    amount: november.visits * AVERAGE_BILL,
    averageBill: AVERAGE_BILL,
  },
  attention: [
    {
      kind: "pendingReward",
      badge: "Pending",
      text: "Free Bun Maska is waiting for Notchs approval",
    },
    {
      kind: "complaint",
      badge: "Reply",
      text: "Notchs replied on complaint C-104",
    },
    {
      kind: "closeToReward",
      badge: String(CLOSE_TO_REWARD),
      text: "customers are 10 points or less from a free Cold Coffee",
    },
    {
      kind: "notchCard",
      badge: "New",
      text: "Your November Notch Card is ready to share",
    },
  ],
  busiest: "Saturdays, 7–9 PM",
  card: { month: "November" },
  firstDays: {
    verifiedVisits: 4,
    target: 10,
    steps: [
      { key: "approved", done: true },
      { key: "paired", done: true },
      { key: "liveTest", done: true },
      { key: "signs", done: false },
      { key: "venuePage", done: false },
      { key: "staff", done: false },
    ],
  },
};

export const venueOffDummyData: VenueOff = {
  since: "14 Jan",
  pinRemovedOn: "14 Apr",
  asks: 38,
  frozenGuests: GUESTS_WITH_POINTS,
  frozenPoints: POINTS_HELD,
  unlockedRewards: 9,
};
