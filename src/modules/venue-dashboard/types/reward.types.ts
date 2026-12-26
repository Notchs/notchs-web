import type { GuestId, IsoDateTime } from "./common.types";

/** "live" once the Notchs team approves it; the venue then switches it on or off. */
export type RewardStatus = "live" | "pending" | "rejected";

export type Reward = {
  /** The API's reward code, e.g. "RWD-7K2M9QXA". */
  id: string;
  name: string;
  points: number;
  /** Counted visits it takes: 50 points = 5 visits. */
  visitsNeeded: number;
  /** What one costs the venue, in rupees. Null when it wasn't given. */
  cost: number | null;
  /** Claims stop for the day once reached. Null: no limit. */
  dailyLimit: number | null;
  /** The venue's note for the Notchs team. Empty when there is none. */
  note: string;
  status: RewardStatus;
  /** Only a live reward can be on. */
  on: boolean;
  /** Given this month. */
  given: number;
  /** When the venue last switched it on or off. Null if it never has. */
  switchedAt: IsoDateTime | null;
  /** When it was sent for approval (or sent again). */
  sentAt: IsoDateTime;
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
  /** When the venue asked for early access. Null if it hasn't. */
  accessRequestedAt: IsoDateTime | null;
  /** "December": the month the counts below are for. */
  period: string;
  /** A customer's visits here count once a day (India time). */
  rules: { pointsPerVisit: number; visitsPerDay: number };
  visits: number;
  given: number;
  pointsSpent: number;
  pointsEarned: number;
  pointsHeld: number;
  closeToReward: number;
  rewards: Reward[];
};

/** "cancelled": the Notch was removed or the account deleted; points back. */
export type RedemptionStatus =
  "waiting" | "given" | "rejected" | "expired" | "cancelled";

/** As the API spells them. */
export type RejectReason = "stock" | "person" | "changed_mind" | "other";

/** One claimed reward: a 4-digit code the customer reads out at the counter. */
export type Redemption = {
  /** The API's claim code, e.g. "RDM-4F8T2NBC". */
  id: string;
  code: string;
  /** "Guest #12". Never a name, handle or number. */
  guestId: GuestId;
  item: string;
  points: number;
  status: RedemptionStatus;
  at: IsoDateTime;
  expiresAt: IsoDateTime;
  visitNumber: number;
  /** "2 Nov": the day of their first visit here. */
  customerSince: string;
  /** Their points here before this claim, and after it once given. */
  balance: number;
  balanceAfter: number;
  rejectReason: RejectReason | null;
};

export type RedemptionsResponse = {
  /** Today's claims (India time), newest first. */
  redemptions: Redemption[];
  /** Codes still waiting, for the "1 waiting" badge. */
  waitingCount: number;
  /** Codes to try on example data. Empty on real data. */
  exampleCodes: string[];
};

export type CodeCheck =
  | { result: "valid" | "expired"; redemption: Redemption }
  | { result: "unknown" };
