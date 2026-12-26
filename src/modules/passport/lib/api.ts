import { ApiError, type ApiRequestOptions } from "@/shared/lib/api-client";
import { endSession, sessionRequest } from "@/shared/lib/session";
import { forgetSignedIn } from "@/shared/lib/signed-in";
import type { ApiSuccess, Paginated } from "@/shared/types/api";

import { USES_MOCK } from "./config";

export type PlaceRef = { id: string; name: string };

/** GET /me → age: the birthday and the words they agree to when saving it. */
export type Age = {
  /** "1998-05-14"; null until they add it. */
  birth_date: string | null;
  /** "18-24", "25-34", "35-44" or "45+"; worked out from birth_date. */
  age_range: string | null;
  /** When they confirmed they are 18+ (on WhatsApp). */
  confirmed_18_plus_at: string | null;
  /** Shown word for word next to the date field; the API stores these words. */
  consent_text: string;
  consent_version: string;
};

/** GET /me: the logged-in customer. */
export type Me = {
  name: string | null;
  handle: string;
  /**
   * Their own number, in full. Shown only on the profile page: never in shared
   * components, links, logs or analytics.
   */
  phone: string | null;
  /** A signed link that works for 15 minutes: never saved or cached. */
  photo_url: string | null;
  city: PlaceRef | null;
  area: PlaceRef | null;
  is_public: boolean;
  founding_member_number: number | null;
  instagram_handle: string | null;
  show_instagram_to_venues: boolean;
  member_since: string;
  age: Age;
  totals: { total_notchs: number; places: number; points: number };
};

/** PATCH /me: only the fields sent change. */
export type MeUpdate = {
  name?: string;
  area_id?: string;
  /** null removes it. */
  instagram_handle?: string | null;
  show_instagram_to_venues?: boolean;
  /** "1998-05-14"; null removes it. */
  birth_date?: string | null;
};

/** GET /me/places: one kind of place, the kind with most visits first. */
export type PlaceKind = {
  category: string;
  category_name: string;
  colour: string;
  places: number;
  visits: number;
  venues: VisitedPlace[];
};

export type VisitedPlace = {
  venue_code: string;
  venue_name: string;
  area: string | null;
  city: string;
  visits: number;
  first_visit: string;
  last_visit: string;
};

/** GET /me/notches/by-location: one city, the busiest first. */
export type CityNotchs = {
  city: PlaceRef;
  total_notchs: number;
  places: number;
  /** area is null for places with no area set. */
  areas: { area: PlaceRef | null; total_notchs: number; places: number }[];
};

/** POST /me/phone-change: send `message` from the new number. */
export type PhoneChange = {
  message: string;
  expires_at: string;
  /** Null until the Notchs WhatsApp number is set up. */
  whatsapp_link: string | null;
};

export type MyRank = { rank: number; points: number };

/** GET /leaderboards/me: my rank in my home city. */
export type Standing = {
  city_id: string | null;
  is_public: boolean;
  month: MyRank | null;
  all_time: MyRank | null;
  /** Rank decay: the share of my points that counts for rank today (100 = all). */
  points_counted_percent: number;
  /** When it next drops unless I get a Notch first; null if it can't. */
  rank_drops_on: string | null;
};

export type Period = "month" | "all";

export type LeaderboardRow = {
  rank: number;
  points: number;
  /** Null when the customer keeps their name hidden. */
  name: string | null;
  handle: string | null;
};

export type Leaderboard = {
  city_id: string;
  period: Period;
  total_people_ranked: number;
  leaders: LeaderboardRow[];
};

/** One verified visit. */
export type Notch = {
  notch_number: number;
  venue_name: string;
  venue_area: string | null;
  category: string;
  colour: string;
  visit_date: string;
  visited_at: string;
  visit_number_here: number;
  points: number;
};

/** A place on the home page (`GET /me/home`). */
export type HomePlace = {
  venue_code: string;
  name: string;
  area: string | null;
  /** The kind of place ("cafe", "turf_gym"...) and its colour, as in `Notch`. */
  category: string;
  colour: string;
};

/** The place they are closest to becoming a Regular at. */
export type NextStep = HomePlace & {
  visits: number;
  /** Counted visits that make a Regular, ever (the same rule venues see). */
  regular_at: number;
};

/**
 * The passport home page in one call. Each part is null when there is
 * nothing real to show: no Notch this month (rank), no place short of
 * Regular (next_step), or no place trending this week they haven't been to
 * (unnotched).
 */
export type Home = {
  /** "2026-12" */
  month: string;
  notchs_this_month: number;
  rank: { rank: number; city: PlaceRef } | null;
  next_step: NextStep | null;
  unnotched: HomePlace | null;
};

/** GET /me/reward: this month's progress to the free-food reward. */
export type Reward = {
  month: string;
  new_cafes: number;
  new_cafes_needed: number;
  qualifies_for_reward: boolean;
  reward_amount_rupees: number;
};

export type Option = { value: string; label: string };

/* ---------- Rewards at each place (notchs-api `rewards`, customer routes) ---------- */

/** "cancelled": the Notch there was removed or the account deleted. */
export type RedemptionStatus =
  "waiting" | "given" | "rejected" | "expired" | "cancelled";

export type RejectReason = "stock" | "person" | "changed_mind" | "other";

/** A claim: the 4-digit code to show at the counter, and what happened. */
export type MyRedemption = {
  redemption_code: string;
  code: string;
  reward_code: string;
  reward_name: string;
  venue_code: string;
  venue_name: string;
  points: number;
  status: RedemptionStatus;
  claimed_at: string;
  /** The code stops working then (10 minutes after the claim). */
  expires_at: string;
  reject_reason: RejectReason | null;
  closed_at: string | null;
};

/** One approved reward at a place, cheapest first. */
export type PlaceReward = {
  reward_code: string;
  name: string;
  points_needed: number;
  /** The place switched it off for now. */
  is_paused: boolean;
  /** Their points here cover it and it isn't paused. */
  is_ready: boolean;
  /** Counted Notchs still needed here: 0 when ready. */
  visits_to_go: number;
  /** Ready, and claimable now: it also needs a Notch here today. */
  can_claim: boolean;
};

/** GET /me/rewards: one place they've been notched at. */
export type RewardPlace = {
  venue_code: string;
  venue_name: string;
  area_name: string | null;
  category: string;
  visits: number;
  /** Points to spend here: never below 0, and a waiting code's are held. */
  points: number;
  /** False while the place is paused or closed: points safe, nothing to claim. */
  on_notchs: boolean;
  rewards_enabled: boolean;
  notched_today: boolean;
  /** Empty while rewards are off here. */
  rewards: PlaceReward[];
  ready_reward: PlaceReward | null;
  next_reward: PlaceReward | null;
  /** A code claimed here that still works: show it again. */
  waiting: MyRedemption | null;
};

/** Ready places first, then the most points. */
export type MyRewards = {
  points_per_visit: number;
  ready_count: number;
  places: RewardPlace[];
};

/** A finished claim. given: points spent; returned: rejected, expired or cancelled. */
export type RewardHistoryItem = MyRedemption & {
  result: "given" | "returned";
};

const request = sessionRequest("user");

/** Calls the API and returns `data`, renewing the short-lived login when needed. */
async function call<T>(path: string, options?: ApiRequestOptions) {
  if (USES_MOCK) {
    // Loaded only in mock mode, so example data never ships otherwise.
    const { mockCall } = await import("../mock/passport.dummydata");
    return (await mockCall(path, options)) as T;
  }
  return (await request<ApiSuccess<T>>(path, options)).data as T;
}

export const getMe = () => call<Me>("/me");

export const updateMe = (body: MeUpdate) =>
  call<Me>("/me", { method: "PATCH", body });

/** Uploads or replaces the profile picture; answers with the whole profile. */
export function uploadPhoto(photo: File) {
  const form = new FormData();
  form.append("photo", photo);
  return call<Me>("/me/photo", { method: "PUT", body: form });
}

export const removePhoto = () => call<Me>("/me/photo", { method: "DELETE" });

export const getPlaces = () => call<PlaceKind[]>("/me/places");

export const getNotchsByLocation = () =>
  call<CityNotchs[]>("/me/notches/by-location");

export const getStanding = () => call<Standing>("/leaderboards/me");

/** Shows or hides my name on the leaderboard; I keep my rank either way. */
export const setNameShown = (isPublic: boolean) =>
  call<Standing>("/leaderboards/me", {
    method: "PATCH",
    body: { is_public: isPublic },
  });

export const getLeaderboard = (cityId: string, period: Period) =>
  call<Leaderboard>("/leaderboards", {
    query: { city_id: cityId, period, limit: 50 },
  });

export const getNotches = (page: number, size: number) =>
  call<Paginated<Notch>>("/me/notches", { query: { page, size } });

export const getReward = () => call<Reward>("/me/reward");

export const getHome = () => call<Home>("/me/home");

export const getMyRewards = () => call<MyRewards>("/me/rewards");

export const getRewardHistory = (page: number, size: number) =>
  call<Paginated<RewardHistoryItem>>("/me/rewards/history", {
    query: { page, size },
  });

/**
 * Locks the points and gives a 4-digit code for 10 minutes. Claiming the
 * same reward again while its code works answers with that same code.
 */
export const claimReward = (rewardCode: string) =>
  call<MyRedemption>(`/me/rewards/${encodeURIComponent(rewardCode)}/claim`, {
    method: "POST",
  });

/** One of my claims, to follow it while the code is on screen. */
export const getRedemption = (redemptionCode: string) =>
  call<MyRedemption>(`/me/redemptions/${encodeURIComponent(redemptionCode)}`);

/** GET /me/referral: my invite link and Star Points. */
export type Referral = {
  invite_code: string;
  invite_link: string;
  star_points: number;
  friends_invited: number;
  friends_notched: number;
  invited_by: string | null;
  can_add_inviter: boolean;
};

export const getReferral = () => call<Referral>("/me/referral");

/** Once, in the first 14 days. */
export const addInviter = (inviteCode: string) =>
  call<Referral>("/me/referral/inviter", {
    method: "POST",
    body: { invite_code: inviteCode },
  });

/** A code to send from the new number; a new one cancels the old. */
export const startPhoneChange = () =>
  call<PhoneChange>("/me/phone-change", { method: "POST" });

/** A live place to claim a missed Notch at (GET /me/claims/venues). */
export type ClaimVenue = {
  venue_code: string;
  name: string;
  area: string | null;
  /** Already a label, e.g. "café". */
  category_name: string;
};

/** POST /me/claims: what to send on WhatsApp, then the bill photo, today. */
export type ClaimStart = {
  claim_code: string;
  venue_name: string;
  message: string;
  whatsapp_link: string | null;
  expires_at: string;
};

export type ClaimStatus =
  "awaiting_photo" | "expired" | "in_review" | "approved" | "rejected";

export type MyClaim = {
  claim_code: string;
  venue_name: string;
  visit_date: string;
  status: ClaimStatus;
  notch_number: number | null;
  reject_reason: string | null;
  created_at: string;
};

export const findClaimVenues = (q: string) =>
  call<ClaimVenue[]>("/me/claims/venues", { query: { q } });

export const startClaim = (venueCode: string) =>
  call<ClaimStart>("/me/claims", {
    method: "POST",
    body: { venue_code: venueCode },
  });

export const getClaims = () => call<MyClaim[]>("/me/claims");

export const getAreas = (cityId: string) =>
  call<Option[]>("/dropdowns/areas", { query: { city_id: cityId } });

/** Deletes the account for good; the backend clears the login cookies. */
export const deleteAccount = () =>
  call<null>("/me/delete", {
    method: "POST",
    body: { confirm: "DELETE" },
  }).then(forgetSignedIn);

/** Ends the session; the backend clears its cookies. */
export function logOut() {
  forgetSignedIn();
  if (USES_MOCK) return Promise.resolve();
  return endSession("user");
}

/** True when the error means the customer isn't logged in. */
export const isLoggedOut = (error: unknown) =>
  error instanceof ApiError && error.status === 401;

/** The API's code for an error, e.g. "passport.photo_invalid". */
export const errorCode = (error: unknown) =>
  error instanceof ApiError ? error.code : null;

/** The API's own message for an error, else `fallback`. */
export const errorMessage = (error: unknown, fallback: string) =>
  error instanceof ApiError && error.code !== "http_error" && error.message
    ? error.message
    : fallback;
