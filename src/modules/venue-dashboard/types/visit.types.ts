import type { GuestId, IsoDateTime } from "./common.types";
import type { CityStanding } from "./overview.types";

export type VisitStatus =
  "Verified" | "Duplicate" | "Expired code" | "In review" | "Not counted";

export type VisitRecord = {
  reference: string;
  receivedAt: IsoDateTime;
  /** Null when the attempt didn't count as a Notch. */
  notchNumber: string | null;
  status: VisitStatus;
  guestId: GuestId;
  detail: string;
  code: string;
  codeWindow: string;
  counterName: string;
  /** Which visit here this was for the guest. Missing until the API sends it. */
  visitNumber?: number;
  /** Points added or spent, and what they hold here after. */
  points?: number;
  balance?: number;
  /** Set when this is a reward, not a visit. */
  reward?: "claimed" | "given";
};

export type VisitKind =
  | "New"
  | "Repeat"
  | "Verified"
  | "Reward claimed"
  | "Reward given"
  | "Not counted";

export type VisitFunnel = {
  attempts: number;
  verified: number;
  duplicate: number;
  expired: number;
  inReview: number;
};

export type VisitInsights = {
  customers: number;
  newCustomers: number;
  returningPeople: number;
  /** The last week can still be running. */
  weeks: { label: string; visits: number; partial: boolean }[];
  hours: { hour: number; visits: number }[];
  trendNote: string;
  hoursNote: string;
};

export type VisitsResponse = {
  funnel: VisitFunnel;
  visits: VisitRecord[];
  /** Missing until the API sends it; the screen then shows the counts only. */
  insights?: VisitInsights;
};

/** One month's card. */
export type NotchCard = {
  monthLabel: string;
  monthName: string;
  visits: number;
  customers: number;
  newPercent: number;
  rewardsGiven: number;
  standing: CityStanding;
  issuedOn: string;
};

export type NotchCardResponse = {
  /** False until a full month with at least 10 verified visits. */
  ready: boolean;
  venueName: string;
  location: string;
  /** Newest first. */
  cards: NotchCard[];
  firstCardOn: string;
  nextCardNote: string;
};

export type FoundingVenueResponse = {
  number: number;
  total: number;
  venueName: string;
  area: string;
  joinedOn: string;
  pilotLabel: string;
};
