import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { adminRoutes } from "@/config/routes";

import { adminContent } from "../content";
import type { AdminScan, AdminVenue, AdminVenueScans } from "../lib/api";
import {
  adminMe,
  venueDetail,
  venueRedemptions,
  venueScans,
} from "../test-data";
import { AdminCustomers } from "./admin-customers";
import { AdminVenueDetailPage } from "./admin-venue-detail";
import { AdminVenues } from "./admin-venues";

const copy = adminContent.venue.scans;
const CODE = "VEN-TEST0001";
const VENUE = `/admin/venues/${CODE}`;
const CLAIMS = `${VENUE}/redemptions`;
const WEEK = `${VENUE}/scans?range=7d`;
const MONTH = `${VENUE}/scans?range=30d`;

let role: "admin" | "reviewer" = "admin";
let search = "";
vi.mock("./admin-gate", () => ({
  useAdmin: () => adminMe(role),
}));
vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(search),
}));

type Answer = { status?: number; code?: string; data?: unknown };
let answers: Record<string, Answer | Promise<Answer>>;
let calls: { path: string; cache?: RequestCache }[];
const asked = () => calls.map(({ path }) => path);

beforeEach(() => {
  role = "admin";
  search = "";
  calls = [];
  answers = {
    [VENUE]: { data: venueDetail },
    [CLAIMS]: { data: venueRedemptions },
    [WEEK]: { data: venueScans },
    [MONTH]: { data: { ...venueScans, range: "30d" } },
  };
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit = {}) => {
      const path = url.replace("/api/v1", "");
      calls.push({ path, cache: init.cache });
      const { status = 200, code, data } = await answers[path];
      return new Response(
        JSON.stringify(
          status < 400
            ? { success: true, message: "OK", data }
            : { success: false, error: { code, message: "Other words" } },
        ),
        { status },
      );
    }),
  );
});
afterEach(() => vi.unstubAllGlobals());

const withScans = (changes: Partial<AdminVenueScans>): Answer => ({
  data: { ...venueScans, ...changes },
});
const open = () => render(<AdminVenueDetailPage code={CODE} />);
const cells = (row: HTMLElement) =>
  within(row)
    .getAllByRole("cell")
    .map((cell) => cell.textContent);

describe("a venue's scans", () => {
  it("shows the totals, the reasons and each attempt", async () => {
    open();
    const [, first, second] = await screen.findAllByRole("row");
    expect(cells(first)).toEqual([
      "25 Dec, 4:05 pm",
      "Verified",
      "1234",
      "@test.m4821",
      "123456",
      "Counter 1",
    ]);
    // Ten past midnight in India, on the next day.
    expect(cells(second)).toEqual([
      "25 Dec, 12:10 am",
      "Code expired",
      "–",
      "Deleted customer",
      "–",
      "–",
    ]);
    // The reward claims have a "Refused" total too.
    const scans = screen.getByRole("region", { name: copy.title });
    const total = (label: string) =>
      within(scans).getByText(label, { selector: "dt" }).nextSibling
        ?.textContent;
    expect(total(copy.attempts)).toBe("4");
    expect(total(copy.verified)).toBe("1");
    expect(total(copy.refused)).toBe("3");
    const reasons = screen.getByText(copy.reasons).parentElement!;
    expect(
      within(reasons)
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual(["Code expired2", "Already got a Notch here today1"]);
    expect(screen.queryByText(/Showing the newest/)).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "@test.m4821" }).getAttribute("href"),
    ).toBe(`${adminRoutes.customers}?q=test.m4821`);
  });

  it("gives a reviewer the same view, with nothing to press", async () => {
    role = "reviewer";
    open();
    expect(await screen.findByText("@test.m4821")).toBeTruthy();
    expect(screen.queryAllByRole("button")).toEqual([]);
  });

  it("shows a reason it doesn't know, with spaces", async () => {
    const scan: AdminScan = {
      ...venueScans.scans[0],
      scan_result: "some_new_reason",
    };
    answers[WEEK] = withScans({ scans: [scan] });
    open();
    expect(await screen.findByText("some new reason")).toBeTruthy();
  });

  it.each([
    [500, 1234, "Showing the newest 500 of 1,234 attempts."],
    [500, 500, null],
  ])("%i rows of %i attempts", async (rows, total_scans, line) => {
    answers[WEEK] = withScans({
      scan_totals: { total_scans, verified: total_scans, refused: {} },
      scans: Array.from({ length: rows }, () => venueScans.scans[0]),
    });
    open();
    await screen.findByRole("table");
    expect(
      screen.queryByText(/Showing the newest/)?.textContent ?? null,
    ).toBe(line);
    expect(screen.queryByText(copy.reasons)).toBeNull();
  });

  it("asks again each time the range changes, and keeps nothing", async () => {
    const none = withScans({
      scan_totals: { total_scans: 0, verified: 0, refused: {} },
      scans: [],
    });
    answers[WEEK] = none;
    answers[MONTH] = none;
    open();
    expect(await screen.findByText(copy.empty["7d"])).toBeTruthy();
    await userEvent.click(screen.getByRole("radio", { name: "30 days" }));
    expect(await screen.findByText(copy.empty["30d"])).toBeTruthy();
    await userEvent.click(screen.getByRole("radio", { name: "7 days" }));
    expect(await screen.findByText(copy.empty["7d"])).toBeTruthy();
    expect(asked()).toEqual([VENUE, CLAIMS, WEEK, MONTH, WEEK]);
    expect(calls.slice(1).every(({ cache }) => cache === "no-store")).toBe(
      true,
    );
  });

  it("ignores a slow answer for the range that was left", async () => {
    let answerWeek: (answer: Answer) => void = () => {};
    answers[WEEK] = new Promise((resolve) => (answerWeek = resolve));
    answers[MONTH] = withScans({
      scans: [{ ...venueScans.scans[0], customer_handle: "month.test" }],
    });
    open();
    await userEvent.click(await screen.findByRole("radio", { name: "30 days" }));
    expect(await screen.findByText("@month.test")).toBeTruthy();
    answerWeek({ data: venueScans });
    await new Promise((done) => setTimeout(done, 20));
    expect(screen.queryByText("@test.m4821")).toBeNull();
    expect(screen.getByText("@month.test")).toBeTruthy();
  });

  it("keeps the venue when only the scans fail, and can retry", async () => {
    answers[WEEK] = { status: 500, code: "http_error" };
    open();
    const retry = await screen.findByRole("button", {
      name: adminContent.retry,
    });
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "Test Cafe",
    );
    answers[WEEK] = { data: venueScans };
    await userEvent.click(retry);
    expect(await screen.findByText("@test.m4821")).toBeTruthy();
  });

  it("says so when the venue is gone", async () => {
    const gone = { status: 404, code: "admin.venue_not_found" };
    answers[WEEK] = gone;
    open();
    await screen.findByRole("heading", { level: 1, name: "Test Cafe" });
    answers[VENUE] = gone;
    expect(
      await screen.findByText(adminContent.venue.notFound),
    ).toBeTruthy();
    expect(asked()).toEqual([VENUE, CLAIMS, WEEK, VENUE]);
  });
});

describe("the venues list", () => {
  it.each([
    [42, 9, false],
    [42, 15, true],
    // Exactly a third is not more than a third.
    [30, 10, false],
    [10, 4, true],
    [9, 9, false],
    [0, 0, false],
  ])("%i scans, %i refused: warns %s", async (scans, refused, warns) => {
    const venue: AdminVenue = {
      venue_code: CODE,
      name: "Test Cafe",
      category: "cafe",
      area: null,
      status: "counter_live",
      joined_at: "2026-12-01T08:00:00Z",
      counter_paired: false,
      counter_online: false,
      counter_last_seen_at: null,
      total_notchs: 1,
      notchs_last_7_days: 1,
      scans_last_7_days: scans,
      refused_scans_last_7_days: refused,
      latitude: null,
      longitude: null,
    };
    answers["/admin/venues?page=1&size=25"] = {
      data: { items: [venue], total: 1, page: 1, size: 25, pages: 1 },
    };
    render(<AdminVenues />);
    const part = await screen.findByText(`${refused} refused`);
    expect(part.closest("td")?.textContent).toBe(
      `${scans} · ${refused} refused`,
    );
    expect(part.className.includes("text-unnotched")).toBe(warns);
  });
});

describe("the customers list", () => {
  it("opens searched by the handle in the link", async () => {
    search = "q=test.m4821";
    const path = "/admin/customers?page=1&size=25&q=test.m4821";
    answers[path] = {
      data: { items: [], total: 0, page: 1, size: 25, pages: 0 },
    };
    render(<AdminCustomers />);
    await waitFor(() => expect(asked()).toEqual([path]));
    expect(screen.getByRole<HTMLInputElement>("searchbox").value).toBe(
      "test.m4821",
    );
    expect(await screen.findByText(adminContent.empty)).toBeTruthy();
  });
});
