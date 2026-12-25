import { describe, expect, it } from "vitest";

import {
  sinceLabel,
  toCodeCheck,
  toRedemption,
  toRedemptions,
  toRewardBody,
  toRewards,
  type ApiRedemption,
  type ApiReward,
  type ApiVenueRewards,
} from "./reward-mappers";

/** Test data only: codes and numbers are made up. */
const apiReward = (change: Partial<ApiReward> = {}): ApiReward => ({
  reward_code: "RWD-TEST0001",
  name: "Free Test Coffee",
  points_needed: 50,
  visits_needed: 5,
  cost_rupees: 60,
  daily_limit: 10,
  note: "Only before 6 PM",
  status: "live",
  is_on: true,
  given_this_month: 9,
  switched_at: "2026-12-21T09:30:00Z",
  sent_at: "2026-12-20T08:00:00Z",
  reviewed_at: "2026-12-20T12:00:00Z",
  review_note: null,
  ...change,
});

const apiRewards = (change: Partial<ApiVenueRewards> = {}): ApiVenueRewards => ({
  rewards_enabled: true,
  access_requested_at: null,
  month: "2026-12",
  month_name: "December",
  rules: { points_per_visit: 10, counted_visits_per_day: 1 },
  this_month: {
    visits: 142,
    rewards_given: 9,
    points_spent: 450,
    points_earned: 1420,
  },
  points_customers_hold: 970,
  customers_close_to_reward: 6,
  rewards: [apiReward()],
  ...change,
});

const apiRedemption = (
  change: Partial<ApiRedemption> = {},
): ApiRedemption => ({
  redemption_code: "RDM-TEST0001",
  code: "4821",
  guest_number: 12,
  reward_code: "RWD-TEST0001",
  reward_name: "Free Test Coffee",
  points: 50,
  status: "waiting",
  claimed_at: "2026-12-23T08:01:00Z",
  expires_at: "2026-12-23T08:11:00Z",
  visit_number_here: 6,
  customer_since: "2026-11-02",
  balance_before: 60,
  balance_after: 10,
  reject_reason: null,
  closed_at: null,
  ...change,
});

describe("toRewards", () => {
  it("reads the month's numbers and the once-a-day rule", () => {
    const data = toRewards(apiRewards());
    expect(data).toMatchObject({
      enabled: true,
      accessRequestedAt: null,
      period: "December",
      rules: { pointsPerVisit: 10, visitsPerDay: 1 },
      visits: 142,
      given: 9,
      pointsSpent: 450,
      pointsEarned: 1420,
      pointsHeld: 970,
      closeToReward: 6,
    });
  });

  it("keys a reward by its reward code and keeps when it was switched", () => {
    const [reward] = toRewards(apiRewards()).rewards;
    expect(reward).toEqual({
      id: "RWD-TEST0001",
      name: "Free Test Coffee",
      points: 50,
      visitsNeeded: 5,
      cost: 60,
      dailyLimit: 10,
      note: "Only before 6 PM",
      status: "live",
      on: true,
      given: 9,
      switchedAt: "2026-12-21T09:30:00Z",
      sentAt: "2026-12-20T08:00:00Z",
      reviewNote: "",
    });
  });

  it("keeps the team's note on a turned-down reward", () => {
    const [reward] = toRewards(
      apiRewards({
        rewards: [
          apiReward({
            status: "rejected",
            is_on: false,
            review_note: "Pick an item worth ₹30 or more.",
            note: null,
            switched_at: null,
          }),
        ],
      }),
    ).rewards;
    expect(reward.reviewNote).toBe("Pick an item worth ₹30 or more.");
    expect(reward.note).toBe("");
    expect(reward.switchedAt).toBeNull();
  });

  it("passes on when the venue asked for early access", () => {
    const data = toRewards(
      apiRewards({
        rewards_enabled: false,
        access_requested_at: "2026-12-18T10:12:00Z",
        rewards: [],
      }),
    );
    expect(data.enabled).toBe(false);
    expect(data.accessRequestedAt).toBe("2026-12-18T10:12:00Z");
  });
});

describe("toRewardBody", () => {
  it("sends the API's field names, with an empty note as null", () => {
    expect(
      toRewardBody({
        name: "  Free Test Bun ",
        points: 80,
        cost: null,
        dailyLimit: null,
        note: "   ",
      }),
    ).toEqual({
      name: "Free Test Bun",
      points_needed: 80,
      cost_rupees: null,
      daily_limit: null,
      note: null,
    });
  });
});

describe("toRedemption", () => {
  it("shows the guest as Guest #12 and never anything about who they are", () => {
    const redemption = toRedemption(apiRedemption());
    expect(redemption.guestId).toBe("Guest #12");
    expect(redemption).toMatchObject({
      id: "RDM-TEST0001",
      code: "4821",
      item: "Free Test Coffee",
      balance: 60,
      balanceAfter: 10,
      visitNumber: 6,
    });
    expect(JSON.stringify(redemption)).not.toMatch(/phone|handle|name"/i);
  });

  it("keeps a cancelled claim and the changed_mind reason as sent", () => {
    expect(toRedemption(apiRedemption({ status: "cancelled" })).status).toBe(
      "cancelled",
    );
    expect(
      toRedemption(
        apiRedemption({ status: "rejected", reject_reason: "changed_mind" }),
      ).rejectReason,
    ).toBe("changed_mind");
  });

  it("reads today's list and its waiting count", () => {
    const data = toRedemptions({
      waiting_count: 1,
      redemptions: [apiRedemption()],
    });
    expect(data.waitingCount).toBe(1);
    expect(data.redemptions).toHaveLength(1);
    expect(data.exampleCodes).toEqual([]);
  });
});

describe("sinceLabel", () => {
  const now = new Date("2026-12-23T08:00:00Z");
  it("shows day and month this year, with the year otherwise", () => {
    expect(sinceLabel("2026-11-02", now)).toBe("2 Nov");
    expect(sinceLabel("2025-11-02", now)).toBe("2 Nov 2025");
  });
  it("leaves a date it can't read as it came", () => {
    expect(sinceLabel("soon", now)).toBe("soon");
  });
});

describe("toCodeCheck", () => {
  it("returns the claim for a valid or expired code", () => {
    const valid = toCodeCheck({
      result: "valid",
      redemption: apiRedemption(),
    });
    expect(valid.result).toBe("valid");
    expect(valid.result !== "unknown" && valid.redemption.code).toBe("4821");

    const expired = toCodeCheck({
      result: "expired",
      redemption: apiRedemption({ status: "expired" }),
    });
    expect(expired.result).toBe("expired");
  });

  it("treats an unknown code, or an answer without its claim, as unknown", () => {
    expect(toCodeCheck({ result: "unknown", redemption: null })).toEqual({
      result: "unknown",
    });
    expect(toCodeCheck({ result: "valid", redemption: null })).toEqual({
      result: "unknown",
    });
  });
});
