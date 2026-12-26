import type { Redemption, Reward, RewardsResponse } from "../types";
import { CLOSE_TO_REWARD } from "./overview.dummydata";
import { november, POINTS_HELD } from "./shared.dummydata";

const POINTS_PER_VISIT = 10;

export const rewards: Reward[] = [
  {
    id: "RWD-7K2M9QXA",
    name: "Free Cold Coffee",
    points: 50,
    visitsNeeded: 5,
    cost: 35,
    dailyLimit: null,
    note: "",
    status: "live",
    on: true,
    given: 14,
    switchedAt: null,
    sentAt: "2026-10-02T10:00:00+05:30",
    reviewNote: "",
  },
  {
    id: "RWD-9A1B2C3D",
    name: "Free Cutting Chai",
    points: 30,
    visitsNeeded: 3,
    cost: 12,
    dailyLimit: 10,
    note: "",
    status: "live",
    on: false,
    given: 4,
    switchedAt: "2026-12-16T11:05:00+05:30",
    sentAt: "2026-10-02T10:00:00+05:30",
    reviewNote: "",
  },
  {
    id: "RWD-5Z6Y7X8W",
    name: "Free Bun Maska",
    points: 80,
    visitsNeeded: 8,
    cost: 45,
    dailyLimit: null,
    note: "Only before 6 PM",
    status: "pending",
    on: false,
    given: 0,
    switchedAt: null,
    sentAt: "2026-12-14T18:20:00+05:30",
    reviewNote: "",
  },
  {
    id: "RWD-2H3J4K5M",
    name: "Free Water Bottle",
    points: 30,
    visitsNeeded: 3,
    cost: 10,
    dailyLimit: null,
    note: "",
    status: "rejected",
    on: false,
    given: 0,
    switchedAt: null,
    sentAt: "2026-12-09T12:00:00+05:30",
    reviewNote:
      "Rewards need to be a real menu item worth ₹30 or more. A paid add-on like a cookie or a chai would work.",
  },
];

export const rewardsSummaryDummyData: Omit<
  RewardsResponse,
  "enabled" | "rewards" | "accessRequestedAt"
> = {
  period: "November",
  rules: { pointsPerVisit: POINTS_PER_VISIT, visitsPerDay: 1 },
  visits: november.visits,
  given: november.rewardsGiven,
  pointsSpent: november.pointsSpent,
  pointsEarned: november.visits * POINTS_PER_VISIT,
  pointsHeld: POINTS_HELD,
  closeToReward: CLOSE_TO_REWARD,
};

const today = (time: string) => `2026-12-16T${time}:00+05:30`;

/** The first one is waiting; its real expiry is set when the page loads. */
export const redemptions: Redemption[] = [
  {
    id: "RDM-4F8T2NBC",
    code: "8492",
    guestId: "Guest #12",
    item: "Free Cold Coffee",
    points: 50,
    status: "waiting",
    at: today("12:33"),
    expiresAt: today("12:43"),
    visitNumber: 6,
    customerSince: "22 Sep",
    balance: 50,
    balanceAfter: 0,
    rejectReason: null,
  },
  {
    id: "RDM-2B3C4D5E",
    code: "5307",
    guestId: "Guest #27",
    item: "Free Cold Coffee",
    points: 50,
    status: "expired",
    at: today("12:08"),
    expiresAt: today("12:18"),
    visitNumber: 5,
    customerSince: "3 Nov",
    balance: 50,
    balanceAfter: 0,
    rejectReason: null,
  },
  {
    id: "RDM-6G7H8J9K",
    code: "1174",
    guestId: "Guest #5",
    item: "Free Cutting Chai",
    points: 30,
    status: "given",
    at: today("10:52"),
    expiresAt: today("11:02"),
    visitNumber: 9,
    customerSince: "18 Oct",
    balance: 90,
    balanceAfter: 60,
    rejectReason: null,
  },
  {
    id: "RDM-1M2N3P4Q",
    code: "6620",
    guestId: "Guest #31",
    item: "Free Cold Coffee",
    points: 50,
    status: "rejected",
    at: today("09:15"),
    expiresAt: today("09:25"),
    visitNumber: 5,
    customerSince: "31 Oct",
    balance: 50,
    balanceAfter: 0,
    rejectReason: "stock",
  },
];

/** Codes to try: one that works and one that has expired. */
export const exampleCodes = ["8492", "5307"];
/** How long the waiting code has left when the page loads. */
export const WAITING_CODE_MS = (7 * 60 + 42) * 1000;
