import type { GuestId, IsoDateTime } from "./common.types";
import type { VisitRecord } from "./visit.types";

/** One range of day-by-day activity, shared by Overview and Analytics. */
export type ActivitySeries = {
  labels: string[];
  visits: number[];
  previousVisits: number[];
  newVisitors: number[];
  newVisitorsPrevious: number;
  uniqueGuests: number;
  returningRate: number;
  returningRatePrevious: number;
  profileViews: number[];
  profileViewsPrevious: number;
  rating: number;
  ratingPrevious: number;
  ratingCount: number;
};

export type WeeklyPoint = { label: string; value: number };

export type DiscoveryStats = {
  seen: number;
  directions: number;
  saves: number;
};

export type CounterSnapshot = {
  online: boolean;
  /** Empty when it has never checked in. */
  lastHeartbeat: IsoDateTime;
  /** Empty before the first verified visit. */
  lastVerifiedVisit: IsoDateTime;
  batteryPercent: number | null;
};

export type SetupStepKey =
  "approved" | "paired" | "liveTest" | "signs" | "venuePage" | "staff";

export type SetupStep = { key: SetupStepKey; done: boolean };

/**
 * "firstDays" until the venue has 10 verified visits; charts open after.
 * "off" once Notchs has stopped here.
 */
export type OverviewStage = "firstDays" | "live" | "off";

/** Where the venue stands among its kind in the city this month. */
export type CityStanding = {
  topPercent: number;
  rank: number;
  of: number;
  /** Places gained since the month before. */
  move: number;
  city: string;
  /** "cafés" */
  category: string;
};

export type AttentionKind =
  "pendingReward" | "complaint" | "closeToReward" | "notchCard";

export type AttentionItem = {
  kind: AttentionKind;
  badge: string;
  text: string;
};

/** What a venue sees once Notchs is off. */
export type VenueOff = {
  since: string;
  pinRemovedOn: string;
  /** Customers who tapped "Ask them to restart" this month. */
  asks: number;
  frozenGuests: number;
  frozenPoints: number;
  unlockedRewards: number;
};

/**
 * Everything optional is shown only when it's there: the API doesn't send it
 * yet, and a missing number is left out, never filled in.
 */
export type OverviewResponse = {
  asOf: IsoDateTime;
  stage: OverviewStage;
  activity: ActivitySeries;
  counter: CounterSnapshot;
  recentVisits: VisitRecord[];
  firstDays: { verifiedVisits: number; target: number; steps: SetupStep[] };
  today?: {
    notches: number;
    rewardsGiven: number;
    newCustomers: number;
    waiting: { guestId: GuestId; item: string; expiresAt: IsoDateTime } | null;
  };
  standing?: CityStanding;
  rewards?: { given: number; pointsSpent: number };
  sales?: { amount: number; averageBill: number };
  attention?: AttentionItem[];
  /** "Saturdays, 7–9 PM" */
  busiest?: string;
  card?: { month: string };
  off?: VenueOff;
};
