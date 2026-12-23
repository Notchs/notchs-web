import type {
  CodeCheck,
  Redemption,
  RedemptionsResponse,
  RejectReason,
  Reward,
  RewardsResponse,
  RewardSuggestion,
} from "../types";
import { guestId } from "./api-mappers";

/**
 * Rewards and reward codes from the API (notchs-api `rewards`), in the shapes
 * the Rewards and Verify screens use. Venues see totals and guest numbers
 * only, never who a customer is.
 */

export type ApiReward = {
  reward_code: string;
  name: string;
  points_needed: number;
  visits_needed: number;
  cost_rupees: number | null;
  daily_limit: number | null;
  note: string | null;
  status: "pending" | "live" | "rejected";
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

type ApiRejectReason = "stock" | "person" | "changed_mind" | "other";

export type ApiRedemption = {
  redemption_code: string;
  code: string;
  guest_number: number;
  reward_code: string;
  reward_name: string;
  points: number;
  status: Redemption["status"];
  claimed_at: string;
  expires_at: string;
  visit_number_here: number;
  customer_since: string;
  balance_before: number;
  balance_after: number;
  reject_reason: ApiRejectReason | null;
  closed_at: string | null;
};

export type ApiRedemptions = {
  redemptions: ApiRedemption[];
  waiting_count: number;
};

export type ApiCodeCheck = {
  result: "valid" | "expired" | "unknown";
  redemption: ApiRedemption | null;
};

const IST = "Asia/Kolkata";

const istDay = (iso: string) =>
  new Date(iso).toLocaleDateString("en-CA", { timeZone: IST });

/** "14 Dec, 18:20" */
const dayAndTime = (iso: string) => {
  const at = new Date(iso);
  const day = at.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: IST,
  });
  const time = at.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: IST,
  });
  return `${day}, ${time}`;
};

/** "11:05 today" or "14 Dec, 18:20" */
const when = (iso: string, now = new Date()) =>
  istDay(iso) === istDay(now.toISOString())
    ? `${dayAndTime(iso).split(", ")[1]} today`
    : dayAndTime(iso);

function toReward(api: ApiReward): Reward {
  const switched =
    api.status === "live" && api.switched_at
      ? `${api.is_on ? "Switched on" : "Paused"} ${when(api.switched_at)}`
      : "";
  return {
    id: api.reward_code,
    name: api.name,
    points: api.points_needed,
    cost: api.cost_rupees,
    status: api.status,
    on: api.status === "live" && api.is_on,
    given: api.given_this_month,
    note: switched,
    sentOn: dayAndTime(api.sent_at),
    reviewNote: api.review_note ?? "",
  };
}

export function toRewards(api: ApiVenueRewards): RewardsResponse {
  return {
    enabled: api.rewards_enabled,
    accessRequested: api.access_requested_at != null,
    period: api.month_name,
    rules: {
      pointsPerVisit: api.rules.points_per_visit,
      countedVisitsPerDay: api.rules.counted_visits_per_day,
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

/** What the suggestion form sends, as the API names it. */
export const toRewardBody = (suggestion: RewardSuggestion) => ({
  name: suggestion.name,
  points_needed: suggestion.points,
  cost_rupees: suggestion.cost,
  daily_limit: suggestion.dailyLimit,
  note: suggestion.note || null,
});

const REJECT_REASONS: Record<ApiRejectReason, RejectReason> = {
  stock: "stock",
  person: "person",
  changed_mind: "changedMind",
  other: "other",
};

export const toApiRejectReason = (reason: RejectReason): ApiRejectReason =>
  reason === "changedMind" ? "changed_mind" : reason;

function toRedemption(api: ApiRedemption): Redemption {
  return {
    id: api.redemption_code,
    code: api.code,
    guestId: guestId(api.guest_number),
    item: api.reward_name,
    points: api.points,
    status: api.status,
    at: api.claimed_at,
    expiresAt: api.expires_at,
    visitNumber: api.visit_number_here,
    customerSince: new Date(
      `${api.customer_since}T00:00:00+05:30`,
    ).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      timeZone: IST,
    }),
    balance: api.balance_before,
    rejectReason: api.reject_reason ? REJECT_REASONS[api.reject_reason] : null,
  };
}

export function toRedemptions(api: ApiRedemptions): RedemptionsResponse {
  return {
    redemptions: api.redemptions.map(toRedemption),
    exampleCodes: [],
  };
}

export function toCodeCheck(api: ApiCodeCheck): CodeCheck {
  if (api.result === "unknown" || !api.redemption) return { result: "unknown" };
  return { result: api.result, redemption: toRedemption(api.redemption) };
}
