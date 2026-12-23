import type { GuestId, IsoDateTime } from "./common.types";

/** "live" once the Notchs team approves it; the venue then switches it on or off. */
export type RewardStatus = "live" | "pending" | "rejected";

export type Reward = {
  id: string;
  name: string;
  points: number;
  /** What one costs the venue, in rupees. Null when it wasn't given. */
  cost: number | null;
  status: RewardStatus;
  /** Only a live reward can be on. */
  on: boolean;
  /** Given in the period. */
  given: number;
  /** "Paused 11:05 today". Empty hides it. */
  note: string;
  sentOn: string;
  /** Why the Notchs team turned it down. Empty unless rejected. */
  reviewNote: string;
};

/** What the "Suggest a new reward" form sends. */
export type RewardSuggestion = {
  name: string;
  points: number;
  cost: number | null;
  dailyLimit: number | null;
  note: string;
};

export type RewardsResponse = {
  /** False until rewards are switched on for this venue. */
  enabled: boolean;
  /** The venue already asked the Notchs team for rewards. */
  accessRequested: boolean;
  /** "November": the month the counts below are for. */
  period: string;
  /** A customer's visits to one place count once a day (India time). */
  rules: { pointsPerVisit: number; countedVisitsPerDay: number };
  visits: number;
  given: number;
  pointsSpent: number;
  pointsEarned: number;
  pointsHeld: number;
  closeToReward: number;
  rewards: Reward[];
};

/** "cancelled": the Notchs team removed the customer's Notch; the points came back. */
export type RedemptionStatus =
  "waiting" | "given" | "rejected" | "expired" | "cancelled";

export type RejectReason = "stock" | "person" | "changedMind" | "other";

/** One claimed reward: a 4-digit code the customer reads out at the counter. */
export type Redemption = {
  id: string;
  code: string;
  guestId: GuestId;
  item: string;
  points: number;
  status: RedemptionStatus;
  at: IsoDateTime;
  expiresAt: IsoDateTime;
  visitNumber: number;
  customerSince: string;
  /** Their points here before this reward. */
  balance: number;
  rejectReason: RejectReason | null;
};

export type RedemptionsResponse = {
  redemptions: Redemption[];
  /** Codes to try on example data. Empty on real data. */
  exampleCodes: string[];
};

export type CodeCheck =
  | { result: "valid" | "expired"; redemption: Redemption }
  | { result: "unknown" };
