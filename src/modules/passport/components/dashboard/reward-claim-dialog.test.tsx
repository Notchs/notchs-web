import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "@/shared/lib/api-client";

import { dashboardContent } from "../../content";
import { claimReward, getRedemption, type MyRedemption } from "../../lib/api";
import { POLL_MS, RewardClaimDialog } from "./reward-claim-dialog";

vi.mock("../../lib/api", async (original) => ({
  ...(await original<typeof import("../../lib/api")>()),
  claimReward: vi.fn(),
  getRedemption: vi.fn(),
}));

const copy = dashboardContent.claim;

/** Test data only. */
const claim = (change: Partial<MyRedemption> = {}): MyRedemption => ({
  redemption_code: "RDM-TEST0001",
  code: "4821",
  reward_code: "RWD-TEST0001",
  reward_name: "Free Test Coffee",
  venue_code: "VEN-TEST0001",
  venue_name: "Test Cafe",
  points: 50,
  status: "waiting",
  claimed_at: new Date().toISOString(),
  expires_at: new Date(Date.now() + 10 * 60_000).toISOString(),
  reject_reason: null,
  closed_at: null,
  ...change,
});

const request = {
  rewardCode: "RWD-TEST0001",
  reward: "Free Test Coffee",
  place: "Test Cafe",
  points: 50,
};

beforeEach(() => {
  Object.defineProperty(document, "visibilityState", {
    configurable: true,
    value: "visible",
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.mocked(claimReward).mockReset();
  vi.mocked(getRedemption).mockReset();
});

describe("RewardClaimDialog", () => {
  it("asks for one code however often Get my code is tapped", async () => {
    let finish: (value: MyRedemption) => void = () => {};
    vi.mocked(claimReward).mockReturnValue(
      new Promise((resolve) => (finish = resolve)),
    );
    const user = userEvent.setup();
    render(<RewardClaimDialog request={request} onClose={() => {}} />);

    const button = screen.getByRole("button", { name: copy.confirm });
    await user.click(button);
    await user.click(button);
    expect(claimReward).toHaveBeenCalledTimes(1);
    expect(claimReward).toHaveBeenCalledWith("RWD-TEST0001");

    await act(async () => finish(claim()));
    expect(screen.getByText("4821")).toBeTruthy();
    expect(screen.getByText(copy.codeTitle)).toBeTruthy();
  });

  it("shows the API's reason when the claim is refused", async () => {
    vi.mocked(claimReward).mockRejectedValue(
      new ApiError(
        409,
        "rewards.notch_today_needed",
        "Get your Notch here today first, then claim at the counter.",
      ),
    );
    const user = userEvent.setup();
    render(<RewardClaimDialog request={request} onClose={() => {}} />);
    await user.click(screen.getByRole("button", { name: copy.confirm }));
    expect((await screen.findByRole("alert")).textContent).toBe(
      "Get your Notch here today first, then claim at the counter.",
    );
  });

  it("follows the code until the counter gives it", async () => {
    vi.useFakeTimers();
    vi.mocked(getRedemption).mockResolvedValue(
      claim({ status: "given", closed_at: new Date().toISOString() }),
    );
    render(<RewardClaimDialog waiting={claim()} onClose={() => {}} />);
    expect(screen.getByText("4821")).toBeTruthy();

    await act(async () => {
      vi.advanceTimersByTime(POLL_MS);
    });
    expect(getRedemption).toHaveBeenCalledWith("RDM-TEST0001");
    expect(screen.getByText(copy.givenTitle("Free Test Coffee"))).toBeTruthy();

    // Settled: no more checks.
    const checks = vi.mocked(getRedemption).mock.calls.length;
    await act(async () => {
      vi.advanceTimersByTime(POLL_MS * 3);
    });
    expect(vi.mocked(getRedemption).mock.calls.length).toBe(checks);
  });

  it("says why a code was rejected and that the points are back", async () => {
    vi.useFakeTimers();
    vi.mocked(getRedemption).mockResolvedValue(
      claim({ status: "rejected", reject_reason: "stock" }),
    );
    render(<RewardClaimDialog waiting={claim()} onClose={() => {}} />);
    await act(async () => {
      vi.advanceTimersByTime(POLL_MS);
    });
    expect(screen.getByText(copy.rejectedTitle("Out of stock"))).toBeTruthy();
    expect(screen.getByText(copy.pointsBack(50))).toBeTruthy();
  });

  it("keeps the code on screen when a check fails, and tries again", async () => {
    vi.useFakeTimers();
    vi.mocked(getRedemption)
      .mockRejectedValueOnce(new TypeError("Failed to fetch"))
      .mockResolvedValue(claim({ status: "cancelled" }));
    render(<RewardClaimDialog waiting={claim()} onClose={() => {}} />);
    await act(async () => {
      vi.advanceTimersByTime(POLL_MS);
    });
    expect(screen.getByText("4821")).toBeTruthy();
    await act(async () => {
      vi.advanceTimersByTime(POLL_MS);
    });
    expect(screen.getAllByText(copy.cancelled).length).toBeGreaterThan(0);
  });

  it("tells the page to reload once a code was made", async () => {
    vi.mocked(claimReward).mockResolvedValue(claim());
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(<RewardClaimDialog request={request} onClose={onClose} />);
    await user.click(screen.getByRole("button", { name: copy.confirm }));
    await screen.findByText("4821");
    // The footer button; the corner ✕ is named Close too.
    const close = screen.getAllByRole("button", { name: copy.done }).at(-1);
    await user.click(close!);
    await waitFor(() => expect(onClose).toHaveBeenCalledWith(true));
  });

  it("tells the page nothing changed when the claim is cancelled", async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(<RewardClaimDialog request={request} onClose={onClose} />);
    await user.click(screen.getByRole("button", { name: copy.cancel }));
    expect(onClose).toHaveBeenCalledWith(false);
    expect(claimReward).not.toHaveBeenCalled();
  });
});
