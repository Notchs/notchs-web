import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "@/shared/lib/api-client";

import { adminContent } from "../content";
import { adminApi, type AdminReward, type Paginated } from "../lib/api";
import { adminMe } from "../test-data";
import { AdminRewards } from "./admin-rewards";

const copy = adminContent.rewards;

let role: "admin" | "reviewer" = "admin";
vi.mock("./admin-gate", () => ({
  useAdmin: () => adminMe(role),
}));

/** Test data only. */
const pending: AdminReward = {
  reward_code: "RWD-TEST0001",
  name: "Free Test Coffee",
  points_needed: 50,
  visits_needed: 5,
  cost_rupees: 60,
  daily_limit: null,
  note: "Only before 6 PM",
  status: "pending",
  is_on: false,
  given_this_month: 0,
  switched_at: null,
  sent_at: "2026-12-20T08:00:00Z",
  reviewed_at: null,
  review_note: null,
  venue_code: "VEN-TEST0001",
  venue_name: "Test Cafe",
  venue_rewards_enabled: true,
};

const page = <T,>(items: T[]): Paginated<T> => ({
  items,
  total: items.length,
  page: 1,
  size: 20,
  pages: 1,
});

beforeEach(() => {
  role = "admin";
  vi.spyOn(adminApi, "rewards").mockResolvedValue(page([pending]));
  vi.spyOn(adminApi, "rewardsAccessRequests").mockResolvedValue(
    page([
      {
        venue_code: "VEN-TEST0002",
        venue_name: "Test Cafe Two",
        venue_status: "counter_live",
        access_requested_at: "2026-12-18T10:12:00Z",
      },
    ]),
  );
  vi.spyOn(adminApi, "approveReward").mockResolvedValue();
  vi.spyOn(adminApi, "turnDownReward").mockResolvedValue();
  vi.spyOn(adminApi, "setVenueRewards").mockResolvedValue();
});

describe("AdminRewards", () => {
  it("lists rewards waiting for review first", async () => {
    render(<AdminRewards />);
    expect(await screen.findByText("Free Test Coffee")).toBeTruthy();
    expect(adminApi.rewards).toHaveBeenCalledWith({
      page: 1,
      size: 20,
      status: "pending",
    });
    expect(screen.getByText("Only before 6 PM")).toBeTruthy();
  });

  it("approves after confirming", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    render(<AdminRewards />);
    await userEvent.click(
      await screen.findByRole("button", { name: copy.approve }),
    );
    expect(adminApi.approveReward).toHaveBeenCalledWith("RWD-TEST0001");
  });

  it("doesn't approve when the confirm is cancelled", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(false);
    render(<AdminRewards />);
    await userEvent.click(
      await screen.findByRole("button", { name: copy.approve }),
    );
    expect(adminApi.approveReward).not.toHaveBeenCalled();
  });

  it("needs a note for the venue to turn a reward down", async () => {
    const prompt = vi.spyOn(window, "prompt").mockReturnValue("   ");
    render(<AdminRewards />);
    const button = await screen.findByRole("button", { name: copy.turnDown });
    await userEvent.click(button);
    expect(adminApi.turnDownReward).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toBe(copy.noteNeeded);

    prompt.mockReturnValue("  Pick an item worth ₹30 or more.  ");
    await userEvent.click(button);
    expect(adminApi.turnDownReward).toHaveBeenCalledWith(
      "RWD-TEST0001",
      "Pick an item worth ₹30 or more.",
    );
  });

  it("shows the API's message when a review was already done", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    vi.mocked(adminApi.approveReward).mockRejectedValue(
      new ApiError(409, "rewards.not_pending", "This reward has already been reviewed."),
    );
    render(<AdminRewards />);
    await userEvent.click(
      await screen.findByRole("button", { name: copy.approve }),
    );
    expect((await screen.findByRole("alert")).textContent).toBe(
      "This reward has already been reviewed.",
    );
  });

  it("lets an admin switch rewards on for a venue that asked", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    render(<AdminRewards />);
    expect(await screen.findByText("Test Cafe Two")).toBeTruthy();
    const [switchOn] = screen.getAllByRole("button", { name: copy.switchOn });
    await userEvent.click(switchOn);
    expect(adminApi.setVenueRewards).toHaveBeenCalledWith(
      "VEN-TEST0002",
      true,
    );
  });

  it("gives a reviewer the review buttons, not the venue switches", async () => {
    role = "reviewer";
    render(<AdminRewards />);
    expect(
      await screen.findByRole("button", { name: copy.approve }),
    ).toBeTruthy();
    await waitFor(() =>
      expect(adminApi.rewardsAccessRequests).not.toHaveBeenCalled(),
    );
    expect(screen.queryByText(copy.requestsTitle)).toBeNull();
    expect(screen.queryByRole("button", { name: copy.switchOff })).toBeNull();
  });
});
