import type {
  CodeCheck,
  Redemption,
  RedemptionsResponse,
  RedemptionStatus,
  RejectReason,
  Reward,
  RewardsResponse,
  RewardStatus,
  RewardSuggestion,
} from "../types";

/**
 * Rewards and claim codes as the API sends them (notchs-api `rewards`, venue
 * and counter routes), turned into the shapes the screens use. The counter
 * never learns who a customer is: a guest number, never a name or phone.
 */

export type ApiReward = {
  reward_code: string;
  name: string;
  points_needed: number;
  visits_needed: number;
  cost_rupees: number | null;
  daily_limit: number | null;
  note: string | null;
  status: RewardStatus;
  is_on: boolean;
  given_this_month: number;
  switched_at: string | null;
  sent_at: string;
  reviewed_at: string | null;
  review_note: string | null;
};

export type ApiVenueRewards = {
  rewards_enabled: boolean;
  access_requested_at: string | null;
  month: string;
  month_name: string;
  rules: { points_per_visit: number; counted_visits_per_day: number };
  this_month: {
    visits: number;
    rewards_given: number;
    points_spent: number;
    points_earned: number;
  };
  points_customers_hold: number;
  customers_close_to_reward: number;
  rewards: ApiReward[];
};

export type ApiRedemption = {
  redemption_code: string;
  code: string;
  guest_number: number;
  reward_code: string;
  reward_name: string;
  points: number;
  status: RedemptionStatus;
  claimed_at: string;
  expires_at: string;
  visit_number_here: number;
  /** "2026-11-02" */
  customer_since: string;
  balance_before: number;
  balance_after: number;
  reject_reason: RejectReason | null;
  closed_at: string | null;
};

export type ApiVenueRedemptions = {
  waiting_count: number;
  redemptions: ApiRedemption[];
};

export type ApiCodeCheck = {
  result: "valid" | "expired" | "unknown";
  redemption: ApiRedemption | null;
};

export function toReward(api: ApiReward): Reward {
  return {
    id: api.reward_code,
    name: api.name,
    points: api.points_needed,
    visitsNeeded: api.visits_needed,
    cost: api.cost_rupees,
    dailyLimit: api.daily_limit,
    note: api.note ?? "",
    status: api.status,
    on: api.is_on,
    given: api.given_this_month,
    switchedAt: api.switched_at,
    sentAt: api.sent_at,
    reviewNote: api.review_note ?? "",
  };
}

export function toRewards(api: ApiVenueRewards): RewardsResponse {
  return {
    enabled: api.rewards_enabled,
    accessRequestedAt: api.access_requested_at,
    period: api.month_name,
    rules: {
      pointsPerVisit: api.rules.points_per_visit,
      visitsPerDay: api.rules.counted_visits_per_day,
    },
    visits: api.this_month.visits,
    given: api.this_month.rewards_given,
    pointsSpent: api.this_month.points_spent,
    pointsEarned: api.this_month.points_earned,
    pointsHeld: api.points_customers_hold,
    closeToReward: api.customers_close_to_reward,
    rewards: api.rewards.map(toReward),
  };
}

/** The POST /venue/rewards and /send-again body. */
export const toRewardBody = (suggestion: RewardSuggestion) => ({
  name: suggestion.name.trim(),
  points_needed: suggestion.points,
  cost_rupees: suggestion.cost,
  daily_limit: suggestion.dailyLimit,
  note: suggestion.note.trim() || null,
});

/** "Guest #12": numbered by their first Notch here, as in venue insights. */
export const guestLabel = (guestNumber: number) => `Guest #${guestNumber}`;

const IST = "Asia/Kolkata";
const istYear = (date: Date) =>
  date.toLocaleDateString("en-GB", { year: "numeric", timeZone: IST });

/** "2 Nov" from "2026-11-02"; with the year when it isn't this year. */
export function sinceLabel(day: string, now = new Date()) {
  const date = new Date(`${day}T12:00:00+05:30`);
  if (Number.isNaN(date.getTime())) return day;
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    ...(istYear(date) === istYear(now) ? {} : { year: "numeric" }),
    timeZone: IST,
  });
}

export function toRedemption(api: ApiRedemption): Redemption {
  return {
    id: api.redemption_code,
    code: api.code,
    guestId: guestLabel(api.guest_number),
    item: api.reward_name,
    points: api.points,
    status: api.status,
    at: api.claimed_at,
    expiresAt: api.expires_at,
    visitNumber: api.visit_number_here,
    customerSince: sinceLabel(api.customer_since),
    balance: api.balance_before,
    balanceAfter: api.balance_after,
    rejectReason: api.reject_reason,
  };
}

export const toRedemptions = (
  api: ApiVenueRedemptions,
): RedemptionsResponse => ({
  redemptions: api.redemptions.map(toRedemption),
  waitingCount: api.waiting_count,
  exampleCodes: [],
});

export function toCodeCheck(api: ApiCodeCheck): CodeCheck {
  if (api.result !== "unknown" && api.redemption) {
    return { result: api.result, redemption: toRedemption(api.redemption) };
  }
  return { result: "unknown" };
}
