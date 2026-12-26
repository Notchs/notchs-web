import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { dashboardContent } from "../../content";
import type {
  MyRedemption,
  PlaceReward,
  RewardHistoryItem,
  RewardPlace,
} from "../../lib/api";
import { ClaimAction, historyNote, placeLine } from "./place-rewards";

const copy = dashboardContent.rewards;

/** Test data only. */
const reward = (change: Partial<PlaceReward> = {}): PlaceReward => ({
  reward_code: "RWD-TEST0001",
  name: "Free Test Coffee",
  points_needed: 50,
  is_paused: false,
  is_ready: true,
  visits_to_go: 0,
  can_claim: true,
  ...change,
});

const place = (change: Partial<RewardPlace> = {}): RewardPlace => ({
  venue_code: "VEN-TEST0001",
  venue_name: "Test Cafe",
  area_name: null,
  category: "cafe",
  visits: 5,
  points: 50,
  on_notchs: true,
  rewards_enabled: true,
  notched_today: true,
  rewards: [reward()],
  ready_reward: reward(),
  next_reward: null,
  waiting: null,
  ...change,
});

const waiting: MyRedemption = {
  redemption_code: "RDM-TEST0001",
  code: "4821",
  reward_code: "RWD-TEST0001",
  reward_name: "Free Test Coffee",
  venue_code: "VEN-TEST0001",
  venue_name: "Test Cafe",
  points: 50,
  status: "waiting",
  claimed_at: "2026-12-23T08:01:00Z",
  expires_at: "2026-12-23T08:11:00Z",
  reject_reason: null,
  closed_at: null,
};

describe("ClaimAction", () => {
  it("offers Claim when the API says it can be claimed", async () => {
    const onClaim = vi.fn();
    render(
      <ClaimAction place={place()} reward={reward()} onClaim={onClaim} />,
    );
    await userEvent.click(
      screen.getByRole("button", { name: dashboardContent.claim.start }),
    );
    expect(onClaim).toHaveBeenCalledWith({
      request: {
        rewardCode: "RWD-TEST0001",
        reward: "Free Test Coffee",
        place: "Test Cafe",
        points: 50,
      },
    });
  });

  it("asks for a Notch today when the reward is ready but there isn't one", () => {
    render(
      <ClaimAction
        place={place({ notched_today: false })}
        reward={reward({ can_claim: false })}
        onClaim={() => {}}
      />,
    );
    expect(screen.getByText(copy.needNotch)).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("says the points are safe while the place is off Notchs", () => {
    render(
      <ClaimAction
        place={place({ on_notchs: false })}
        reward={reward({ can_claim: false })}
        onClaim={() => {}}
      />,
    );
    expect(screen.getByText(copy.offSafe)).toBeTruthy();
  });

  it("says a paused reward is paused", () => {
    render(
      <ClaimAction
        place={place()}
        reward={reward({ is_paused: true, is_ready: false, can_claim: false })}
        onClaim={() => {}}
      />,
    );
    expect(screen.getByText(copy.paused)).toBeTruthy();
  });

  it("shows the waiting code again instead of claiming twice", async () => {
    const onClaim = vi.fn();
    render(
      <ClaimAction
        place={place({ waiting })}
        reward={reward()}
        onClaim={onClaim}
      />,
    );
    expect(
      screen.queryByRole("button", { name: dashboardContent.claim.start }),
    ).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: copy.showCode }));
    expect(onClaim).toHaveBeenCalledWith({ waiting });
  });

  it("offers nothing for another reward while a code waits at the place", () => {
    render(
      <ClaimAction
        place={place({ waiting })}
        reward={reward({ reward_code: "RWD-TEST0002" })}
        onClaim={() => {}}
      />,
    );
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("placeLine", () => {
  it("names the ready reward, the next one, or why there is none", () => {
    expect(placeLine(place())).toBe(copy.readyNow("Free Test Coffee"));
    expect(
      placeLine(
        place({
          ready_reward: null,
          next_reward: reward({ is_ready: false, visits_to_go: 3 }),
        }),
      ),
    ).toBe(copy.nextAt("Free Test Coffee", 50, "3 more visits"));
    expect(placeLine(place({ on_notchs: false }))).toBe(copy.offSafe);
    expect(
      placeLine(place({ rewards: [], ready_reward: null, next_reward: null })),
    ).toBe(copy.noneHere);
  });
});

describe("historyNote", () => {
  const item = (change: Partial<RewardHistoryItem>): RewardHistoryItem => ({
    ...waiting,
    status: "given",
    result: "given",
    ...change,
  });
  it("puts each outcome in words", () => {
    expect(historyNote(item({}))).toBe(copy.what.given);
    expect(
      historyNote(
        item({ status: "rejected", result: "returned", reject_reason: "person" }),
      ),
    ).toBe(copy.what.rejected("Wrong person"));
    expect(historyNote(item({ status: "expired", result: "returned" }))).toBe(
      copy.what.expired,
    );
    expect(historyNote(item({ status: "cancelled", result: "returned" }))).toBe(
      copy.what.cancelled,
    );
  });
});
