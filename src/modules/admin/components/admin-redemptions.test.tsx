import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { adminRoutes } from "@/config/routes";
import { ApiError } from "@/shared/lib/api-client";

import { adminContent } from "../content";
import {
  adminApi,
  type AdminRedemption,
  type AdminRedemptions as Page,
} from "../lib/api";
import { adminMe, reviewerPermissions, venueRedemptions } from "../test-data";
import { AdminNav } from "./admin-nav";
import { AdminRedemptions } from "./admin-redemptions";
import { PageAccess } from "./page-access";

const copy = adminContent.redemptions;

let me = adminMe();
vi.mock("./admin-gate", () => ({ useAdmin: () => me }));

let address = "";
const router = { push: vi.fn(), replace: vi.fn() };
vi.mock("next/navigation", () => ({
  usePathname: () => "/admin/redemptions",
  useRouter: () => router,
  useSearchParams: () => new URLSearchParams(address),
}));

/** Test data only. */
const claim = (change: Partial<AdminRedemption> = {}): AdminRedemption => ({
  redemption_code: "RDM-TEST0001",
  claimed_at: "2026-12-26T08:30:00Z",
  venue_code: "VEN-TEST0001",
  venue_name: "Test Cafe",
  reward_code: "RWD-TEST0001",
  reward_name: "Free coffee",
  customer_handle: "test.customer",
  points: 1150,
  status: "rejected",
  reject_reason: "person",
  closed_at: "2026-12-26T20:32:00Z",
  ...change,
});
const page = (items: AdminRedemption[], change: Partial<Page> = {}): Page => ({
  items,
  total: items.length,
  page: 1,
  size: 20,
  pages: 1,
  since: "2026-11-27",
  until: "2026-12-26",
  totals: venueRedemptions.totals,
  ...change,
});

const answer = (value: Page) =>
  vi.spyOn(adminApi, "redemptions").mockResolvedValue(value);
const refuse = (status: number, code: string, message = "Refused") =>
  vi
    .spyOn(adminApi, "redemptions")
    .mockRejectedValue(new ApiError(status, code, message));
const asked = () => vi.mocked(adminApi.redemptions).mock.lastCall?.[0];
/** The address the page last moved to, as its query values. */
const movedTo = () => {
  const href = String(router.push.mock.lastCall?.[0]);
  expect(href.split("?")[0]).toBe(adminRoutes.redemptions);
  return Object.fromEntries(new URLSearchParams(href.split("?")[1]));
};
const total = (label: string) =>
  screen.getByText(label, { selector: "dt" }).nextElementSibling?.textContent;
const box = (label: string) => screen.getByLabelText<HTMLInputElement>(label);
const setDay = async (label: string, day: string) => {
  await userEvent.clear(box(label));
  if (day) await userEvent.type(box(label), day);
};
const pressApply = () =>
  userEvent.click(screen.getByRole("button", { name: copy.apply }));

beforeEach(() => {
  me = adminMe();
  address = "";
  router.push.mockReset();
  router.replace.mockReset();
  // Only the clock's date: the timers stay real for the page's loading.
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-26T12:00:00Z") });
  answer(page([claim()]));
  return () => vi.useRealTimers();
});

describe("who can see it", () => {
  const open = () =>
    render(
      <>
        <AdminNav />
        <PageAccess>
          <AdminRedemptions />
        </PageAccess>
      </>,
    );

  it.each(["admin", "reviewer"] as const)(
    "needs redemptions.view, whatever the role (%s)",
    (role) => {
      me = adminMe(role, reviewerPermissions);
      open();
      expect(screen.getByText(adminContent.noAccess)).toBeTruthy();
      expect(screen.queryByRole("link", { name: "Redemptions" })).toBeNull();
      expect(adminApi.redemptions).not.toHaveBeenCalled();
    },
  );

  it("opens for anyone with the tick, with nothing to give or refuse", async () => {
    me = adminMe("reviewer", ["redemptions.view"]);
    open();
    expect(await screen.findByText("Test Cafe")).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "Redemptions" }).getAttribute("href"),
    ).toBe(adminRoutes.redemptions);
    // They can't open venues, so the name isn't a link.
    expect(screen.queryByRole("link", { name: "Test Cafe" })).toBeNull();
    expect(
      screen.getAllByRole("button").map((button) => button.textContent),
    ).toEqual([copy.apply, adminContent.previous, adminContent.next]);
  });

  it("shows no access on a 403", async () => {
    refuse(403, "admin.permission_denied");
    render(<AdminRedemptions />);
    expect(await screen.findByText(adminContent.noAccess)).toBeTruthy();
    expect(screen.queryByLabelText(copy.handle)).toBeNull();
  });

  it("goes to the admin login on a 401", async () => {
    refuse(401, "auth.required");
    render(<AdminRedemptions />);
    await waitFor(() =>
      expect(router.replace).toHaveBeenCalledWith(adminRoutes.login),
    );
  });
});

describe("filters", () => {
  it("leaves out empty filters, and shows the usual 30 days", async () => {
    render(<AdminRedemptions />);
    await screen.findByText("Test Cafe");
    expect(asked()).toEqual({ page: 1, size: 20 });
    expect(box(copy.since).value).toBe("2026-11-27");
    expect(box(copy.until).value).toBe("2026-12-26");
  });

  it("reads all filters together from the address", async () => {
    address =
      "venue_code=VEN-TEST0001&status=given&handle=%40Test.Customer&since=2026-12-01&until=2026-12-02&page=2";
    render(<AdminRedemptions />);
    await screen.findByText("Test Cafe");
    expect(asked()).toEqual({
      page: 2,
      size: 20,
      venue_code: "VEN-TEST0001",
      status: "given",
      handle: "test.customer",
      since: "2026-12-01",
      until: "2026-12-02",
    });
  });

  it("leaves out address values the API would refuse", async () => {
    address =
      "venue_code=VEN-1&status=stolen&handle=ab&since=2026-02-31&until=soon&page=0";
    render(<AdminRedemptions />);
    await screen.findByText("Test Cafe");
    expect(asked()).toEqual({ page: 1, size: 20 });
  });

  it("applies a result straight away, back on page 1", async () => {
    address = "venue_code=VEN-TEST0001&page=3";
    render(<AdminRedemptions />);
    await userEvent.selectOptions(
      screen.getByLabelText(copy.result),
      "Refused",
    );
    expect(movedTo()).toEqual({
      venue_code: "VEN-TEST0001",
      status: "rejected",
    });
  });

  it.each([
    [copy.handle, " @Test.Customer {Enter}", { handle: "test.customer" }],
    [copy.venueCode, " ven-test0001{Enter}", { venue_code: "VEN-TEST0001" }],
  ])("tidies what is typed in %s", async (label, typed, expected) => {
    address = "page=2";
    render(<AdminRedemptions />);
    await userEvent.type(box(label), typed);
    expect(movedTo()).toEqual(expected);
  });

  it.each([
    [copy.handle, "ab{Enter}", copy.handleInvalid],
    [copy.handle, "two words{Enter}", copy.handleInvalid],
    [copy.venueCode, "VEN-12{Enter}", copy.venueInvalid],
  ])("explains a wrong %s without asking: %s", async (label, typed, words) => {
    render(<AdminRedemptions />);
    await userEvent.type(box(label), typed);
    expect(screen.getByRole("alert").textContent).toBe(words);
    expect(router.push).not.toHaveBeenCalled();
  });

  it("sends both days once one of them changes", async () => {
    render(<AdminRedemptions />);
    await setDay(copy.until, "2026-12-10");
    await pressApply();
    expect(movedTo()).toEqual({ since: "2026-11-27", until: "2026-12-10" });
  });

  it("goes back to the usual days when both are emptied", async () => {
    address = "since=2026-12-01&until=2026-12-02";
    render(<AdminRedemptions />);
    await setDay(copy.since, "");
    await setDay(copy.until, "");
    await pressApply();
    expect(movedTo()).toEqual({});
  });

  it("loads again when Apply changes nothing", async () => {
    render(<AdminRedemptions />);
    await screen.findByText("Test Cafe");
    await pressApply();
    await waitFor(() => expect(adminApi.redemptions).toHaveBeenCalledTimes(2));
    expect(router.push).not.toHaveBeenCalled();
  });

  it("shows the API's words next to the dates for a wrong range", async () => {
    refuse(422, "admin.range_invalid", "Choose at most a year.");
    render(<AdminRedemptions />);
    const words = await screen.findByRole("alert");
    expect(words.textContent).toBe("Choose at most a year.");
    expect(words.parentElement?.contains(box(copy.since))).toBe(true);
    expect(screen.queryByRole("table")).toBeNull();
  });

  it.each([
    [422, "validation_error", copy.checkFilters],
    [404, "admin.venue_not_found", adminContent.venue.notFound],
  ])("%i %s says: %s", async (status, code, words) => {
    refuse(status, code);
    render(<AdminRedemptions />);
    expect((await screen.findByRole("alert")).textContent).toBe(words);
    expect(box(copy.venueCode)).toBeTruthy();
  });
});

describe("totals", () => {
  it("shows every total, the reasons and the incomplete cost", async () => {
    render(<AdminRedemptions />);
    await screen.findByText("Test Cafe");
    expect(total("Claimed")?.trim()).toBe("9");
    expect(total("Given")?.trim()).toBe("3");
    expect(total("Refused")).toBe("3 Different person2Out of stock1");
    expect(total("Expired")?.trim()).toBe("2");
    expect(total("Cancelled")?.trim()).toBe("0");
    expect(total("Waiting")?.trim()).toBe("1");
    expect(total("Points given")?.trim()).toBe("1,150");
    expect(total(copy.totals.cost)).toBe("₹240 (1 reward has no cost entered)");
    expect(screen.queryByText(copy.totalsNote)).toBeNull();
  });

  it("says nothing about costs when every reward has one", async () => {
    answer(
      page([claim()], {
        totals: { ...venueRedemptions.totals, given_without_cost: 0 },
      }),
    );
    render(<AdminRedemptions />);
    await screen.findByText("Test Cafe");
    expect(total(copy.totals.cost)?.trim()).toBe("₹240");
  });

  it("keeps the API's totals when a result is chosen", async () => {
    address = "status=rejected";
    answer(page([claim()], { total: 3 }));
    render(<AdminRedemptions />);
    expect(await screen.findByText(adminContent.totalLabel(3))).toBeTruthy();
    expect(total("Claimed")?.trim()).toBe("9");
    expect(screen.getByText(copy.totalsNote)).toBeTruthy();
  });
});

describe("claims", () => {
  const cells = (row: HTMLElement) =>
    within(row)
      .getAllByRole("cell")
      .map((cell) => cell.textContent);

  it("shows each claim in India's time, and links its venue", async () => {
    render(<AdminRedemptions />);
    const link = await screen.findByRole("link", { name: "Test Cafe" });
    expect(link.getAttribute("href")).toBe(
      `${adminRoutes.venues}/VEN-TEST0001`,
    );
    expect(cells(link.closest("tr")!)).toEqual([
      "26 Dec, 14:00",
      "Test Cafe",
      "Free coffee",
      "@test.customer",
      "1,150",
      "RefusedDifferent person",
      // After midnight in India: the next day.
      "27 Dec, 02:02",
    ]);
  });

  it("shows a deleted customer and a claim still waiting", async () => {
    answer(
      page([
        claim({
          customer_handle: null,
          status: "waiting",
          reject_reason: null,
          closed_at: null,
        }),
      ]),
    );
    render(<AdminRedemptions />);
    const row = (await screen.findByText("Deleted customer")).closest("tr")!;
    expect(cells(row).slice(5)).toEqual(["Waiting", "–"]);
  });

  it.each([
    ["given", "Given"],
    ["expired", "Expired"],
    ["cancelled", "Cancelled"],
  ])("labels %s", async (status, label) => {
    answer(page([claim({ status, reject_reason: null })]));
    render(<AdminRedemptions />);
    const row = (await screen.findByText("Test Cafe")).closest("tr")!;
    expect(cells(row)[5]).toBe(label);
  });

  it("moves pages in the address, keeping the filters", async () => {
    address = "status=given";
    answer(page([claim()], { total: 41, pages: 3 }));
    render(<AdminRedemptions />);
    await userEvent.click(
      await screen.findByRole("button", { name: adminContent.next }),
    );
    expect(movedTo()).toEqual({ status: "given", page: "2" });
  });

  it("says when there are no claims", async () => {
    answer(page([], { pages: 0 }));
    render(<AdminRedemptions />);
    expect(screen.getByText(adminContent.loading)).toBeTruthy();
    expect(
      await screen.findByText("No reward claims for these filters."),
    ).toBeTruthy();
    expect(screen.queryByRole("table")).toBeNull();
  });

  it("offers another try when loading fails", async () => {
    refuse(500, "http_error");
    render(<AdminRedemptions />);
    const retry = await screen.findByRole("button", {
      name: adminContent.retry,
    });
    answer(page([claim()]));
    await userEvent.click(retry);
    expect(await screen.findByText("Test Cafe")).toBeTruthy();
  });
});
