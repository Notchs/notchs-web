import type { Redemption, Reward, RewardsResponse } from "../types";
import { CLOSE_TO_REWARD } from "./overview.dummydata";
import { november, POINTS_HELD } from "./shared.dummydata";

const POINTS_PER_VISIT = 10;

export const rewards: Reward[] = [
  {
    id: "r1",
    name: "Free Cold Coffee",
    points: 50,
    cost: 35,
    status: "live",
    on: true,
    given: 14,
    note: "Set up with Notchs at onboarding",
    sentOn: "",
    reviewNote: "",
  },
  {
    id: "r2",
    name: "Free Cutting Chai",
    points: 30,
    cost: 12,
    status: "live",
    on: false,
    given: 4,
    note: "Paused 11:05 today",
    sentOn: "",
    reviewNote: "",
  },
  {
    id: "r3",
    name: "Free Bun Maska",
    points: 80,
    cost: 45,
    status: "pending",
    on: false,
    given: 0,
    note: "",
    sentOn: "14 Dec, 18:20",
    reviewNote: "",
  },
  {
    id: "r4",
    name: "Free Water Bottle",
    points: 20,
    cost: 10,
    status: "rejected",
    on: false,
    given: 0,
    note: "",
    sentOn: "9 Dec",
    reviewNote:
      "Rewards need to be a real menu item worth ₹30 or more. A paid add-on like a cookie or a chai would work.",
  },
];

export const rewardsSummaryDummyData: Omit<
  RewardsResponse,
  "enabled" | "rewards"
> = {
  period: "November",
  accessRequested: false,
  rules: { pointsPerVisit: POINTS_PER_VISIT, countedVisitsPerDay: 1 },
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
    id: "R-2287",
    code: "8492",
    guestId: "G-7F3A",
    item: "Free Cold Coffee",
    points: 50,
    status: "waiting",
    at: today("12:33"),
    expiresAt: today("12:43"),
    visitNumber: 6,
    customerSince: "22 Sep",
    balance: 50,
    rejectReason: null,
  },
  {
    id: "R-2285",
    code: "5307",
    guestId: "G-C415",
    item: "Free Cold Coffee",
    points: 50,
    status: "expired",
    at: today("12:08"),
    expiresAt: today("12:18"),
    visitNumber: 5,
    customerSince: "3 Nov",
    balance: 50,
    rejectReason: null,
  },
  {
    id: "R-2286",
    code: "1174",
    guestId: "G-91F0",
    item: "Free Cutting Chai",
    points: 30,
    status: "given",
    at: today("10:52"),
    expiresAt: today("11:02"),
    visitNumber: 9,
    customerSince: "18 Oct",
    balance: 90,
    rejectReason: null,
  },
  {
    id: "R-2284",
    code: "6620",
    guestId: "G-3E5F",
    item: "Free Cold Coffee",
    points: 50,
    status: "rejected",
    at: today("09:15"),
    expiresAt: today("09:25"),
    visitNumber: 5,
    customerSince: "31 Oct",
    balance: 50,
    rejectReason: "stock",
  },
];

/** Codes to try: one that works and one that has expired. */
export const exampleCodes = ["8492", "5307"];
/** How long the waiting code has left when the page loads. */
export const WAITING_CODE_MS = (7 * 60 + 42) * 1000;
