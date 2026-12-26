import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { adminRoutes } from "@/config/routes";
import { ApiError } from "@/shared/lib/api-client";

import { adminContent } from "../content";
import { adminApi } from "../lib/api";
import {
  adminMe,
  reviewerPermissions,
  venueDetail,
  venueRedemptions,
  venueScans,
} from "../test-data";
import { AdminVenueDetailPage } from "./admin-venue-detail";

const copy = adminContent.redemptions.venue;
const CODE = "VEN-TEST0001";

let me = adminMe();
vi.mock("./admin-gate", () => ({ useAdmin: () => me }));

const refuse = (status: number, code: string) =>
  vi
    .spyOn(adminApi, "venueRedemptions")
    .mockRejectedValue(new ApiError(status, code, "Refused"));
const open = () => render(<AdminVenueDetailPage code={CODE} />);
const venueName = () => screen.findByRole("heading", { level: 1 });

beforeEach(() => {
  me = adminMe();
  vi.spyOn(adminApi, "venue").mockResolvedValue(venueDetail);
  vi.spyOn(adminApi, "venueScans").mockResolvedValue(venueScans);
  vi.spyOn(adminApi, "venueRedemptions").mockResolvedValue(venueRedemptions);
});

describe("a venue's reward claims", () => {
  it("shows the totals and links to all its claims", async () => {
    open();
    expect(
      await screen.findByText("Last 30 days: 27 Nov 2026 to 26 Dec 2026"),
    ).toBeTruthy();
    expect(
      screen.getByText("Claimed", { selector: "dt" }).nextElementSibling
        ?.textContent,
    ).toBe("9 ");
    expect(
      screen.getByRole("link", { name: copy.seeAll }).getAttribute("href"),
    ).toBe(`${adminRoutes.redemptions}?venue_code=${CODE}`);
    expect(adminApi.venueRedemptions).toHaveBeenCalledWith(CODE);
    // Nothing extra without warnings.
    expect(screen.queryByRole("list", { name: copy.warnings })).toBeNull();
  });

  it("shows each warning as the API wrote it, not as an error", async () => {
    const messages = ["3 claims were refused. Test words.", "5 codes ran out."];
    vi.mocked(adminApi.venueRedemptions).mockResolvedValue({
      ...venueRedemptions,
      warnings: [
        { kind: "shared_codes", count: 3, message: messages[0] },
        { kind: "many_expired", count: 5, message: messages[1] },
      ],
    });
    open();
    const list = await screen.findByRole("list", { name: copy.warnings });
    expect([...list.children].map((item) => item.textContent)).toEqual(
      messages,
    );
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("isn't there, and asks nothing, without redemptions.view", async () => {
    me = adminMe("admin", reviewerPermissions);
    open();
    await venueName();
    expect(screen.queryByText(copy.title)).toBeNull();
    expect(adminApi.venueRedemptions).not.toHaveBeenCalled();
  });

  it("keeps the rest of the venue when only this fails, and can retry", async () => {
    refuse(500, "http_error");
    open();
    const retry = await screen.findByRole("button", {
      name: adminContent.retry,
    });
    expect((await venueName()).textContent).toBe("Test Cafe");
    expect(await screen.findByText("@test.m4821")).toBeTruthy();
    vi.mocked(adminApi.venueRedemptions).mockResolvedValue(venueRedemptions);
    await userEvent.click(retry);
    expect(await screen.findByText(/^Last 30 days: /)).toBeTruthy();
  });

  it("shows the usual state when the venue is gone", async () => {
    refuse(404, "admin.venue_not_found");
    open();
    await venueName();
    vi.mocked(adminApi.venue).mockRejectedValue(
      new ApiError(404, "admin.venue_not_found", "Gone"),
    );
    await waitFor(() =>
      expect(screen.getByText(adminContent.venue.notFound)).toBeTruthy(),
    );
  });
});
