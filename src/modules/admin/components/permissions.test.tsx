import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentType } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { adminContent, adminSections } from "../content";
import { adminMe } from "../test-data";
import { AdminApplications } from "./admin-applications";
import { AdminClaims } from "./admin-claims";
import { AdminCustomers } from "./admin-customers";
import { AdminGate } from "./admin-gate";
import { AdminNotchs } from "./admin-notchs";
import { AdminShell } from "./admin-shell";
import { AdminVenues } from "./admin-venues";

let pathname = "/admin";
const router = { push: vi.fn(), replace: vi.fn() };
vi.mock("next/navigation", () => ({
  usePathname: () => pathname,
  useRouter: () => router,
  useSearchParams: () => new URLSearchParams(),
}));

type Answer = { status: number; code: string } | { data: unknown };
let answers: Record<string, Answer>;
let calls: string[];

/** Test data only. */
const page = (item: object) => ({
  data: { items: [item], total: 1, page: 1, size: 20, pages: 1 },
});
const AT = "2026-12-24T08:00:00Z";
const REVOKE = "POST /admin/venues/VEN-TEST0001/notchs/7/revoke";

const allow = (...permissions: string[]) => {
  answers["GET /admin/me"] = { data: adminMe("reviewer", permissions) };
};

beforeEach(() => {
  pathname = "/admin";
  calls = [];
  answers = {
    "GET /dropdowns/areas": { data: [] },
    "GET /admin/venue-applications": page({
      id: "1",
      application_code: "APP-TEST0001",
      status: "pending",
      venue_name: "Test Cafe",
      category: "cafe",
      city_id: "city",
      google_maps_url: "https://test.example",
      landmark: null,
      contact_name: "Test",
      email: "t@test.example",
      phone: "0",
      notes: null,
      created_at: AT,
    }),
    "GET /admin/venues": page({
      venue_code: "VEN-TEST0001",
      name: "Test Cafe",
      category: "cafe",
      area: null,
      status: "counter_live",
      joined_at: AT,
      counter_paired: false,
      counter_online: false,
      counter_last_seen_at: null,
      total_notchs: 0,
      notchs_last_7_days: 0,
      scans_last_7_days: 0,
      refused_scans_last_7_days: 0,
    }),
    "GET /admin/notchs": page({
      venue_code: "VEN-TEST0001",
      venue_name: "Test Cafe",
      notch_number: 7,
      customer_handle: null,
      visit_date: "2026-12-24",
      visited_at: AT,
      visit_number_here: 1,
      status: "valid",
      points: 10,
    }),
    "GET /admin/customers": page({
      handle: "test.guest",
      name: null,
      phone_last_4_digits: "1234",
      city: null,
      status: "active",
      founding_member_number: null,
      total_notchs: 0,
      joined_at: AT,
      last_seen_at: null,
    }),
    "GET /admin/claims": page({
      claim_code: "CLM-TEST0001",
      status: "in_review",
      venue_name: "Test Cafe",
      venue_code: "VEN-TEST0001",
      category_name: "Café",
      customer_handle: "test.guest",
      visit_date: "2026-12-24",
      created_at: AT,
      photo_received_at: null,
      photo_available: false,
      counter_last_seen_at: null,
      reviewed_by: null,
      reviewed_at: null,
      reject_reason: null,
      notch_number: null,
    }),
  };
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit = {}) => {
      const path = url.replace("/api/v1", "").split("?")[0];
      const call = `${init.method ?? "GET"} ${path}`;
      calls.push(call);
      const answer = answers[call] ?? { status: 404, code: "test.none" };
      return "data" in answer
        ? new Response(
            JSON.stringify({ success: true, message: "OK", data: answer.data }),
          )
        : new Response(
            JSON.stringify({
              success: false,
              error: { code: answer.code, message: "API words" },
            }),
            { status: answer.status },
          );
    }),
  );
});
afterEach(() => vi.unstubAllGlobals());

const panel = (Screen: ComponentType) => (
  <AdminGate>
    <AdminShell>
      <Screen />
    </AdminShell>
  </AdminGate>
);
const Blank = () => <p>The page</p>;
const askedWho = () => calls.filter((call) => call === "GET /admin/me").length;

describe("the sidebar", () => {
  it("lists only the sections with a view tick", async () => {
    // An edit tick alone opens nothing.
    allow("dashboard.view", "claims.view", "venues.edit");
    render(panel(Blank));
    await screen.findByText("The page");
    const shown = adminSections
      .map(({ label }) => label)
      .filter((label) => screen.queryAllByRole("link", { name: label }).length);
    expect(shown).toEqual(["Dashboard", "Claims"]);
  });
});

describe("a page opened without its view tick", () => {
  it.each([
    "/admin",
    "/admin/venues",
    "/admin/venues/VEN-TEST0001",
    // As the browser sees them on the admin host.
    "/venues",
    "/users",
    "/roles",
    "/system",
  ])("%s says so", async (path) => {
    pathname = path;
    allow("customers.view");
    render(panel(Blank));
    expect(await screen.findByText(adminContent.noAccess)).toBeTruthy();
    expect(screen.queryByText("The page")).toBeNull();
  });

  it("my profile is open to everyone", async () => {
    pathname = "/admin/profile";
    allow();
    render(panel(Blank));
    expect(await screen.findByText("The page")).toBeTruthy();
  });
});

describe("buttons follow their own tick", () => {
  it.each<[string, ComponentType, string, string]>([
    [
      "venue_applications.edit",
      AdminApplications,
      "/admin/applications",
      adminContent.applications.approve,
    ],
    ["venues.edit", AdminVenues, "/admin/venues", adminContent.venues.pause],
    ["notchs.delete", AdminNotchs, "/admin/notchs", adminContent.notchs.remove],
    [
      "customers.edit",
      AdminCustomers,
      "/admin/customers",
      adminContent.customers.block,
    ],
    ["claims.edit", AdminClaims, "/admin/claims", adminContent.claims.approve],
  ])("%s", async (tick, Screen, path, button) => {
    pathname = path;
    const view = `${tick.split(".")[0]}.view`;
    allow(view);
    const { unmount } = render(panel(Screen));
    await screen.findAllByText(/Test Cafe|test\.guest/);
    expect(screen.queryByRole("button", { name: button })).toBeNull();
    unmount();

    allow(view, tick);
    render(panel(Screen));
    expect(await screen.findByRole("button", { name: button })).toBeTruthy();
  });
});

describe("a role changed while a page is open", () => {
  it("asks who they are again on each page", async () => {
    allow("dashboard.view", "venues.view");
    const { rerender } = render(panel(Blank));
    await screen.findByText("The page");
    expect(askedWho()).toBe(1);

    allow("dashboard.view");
    pathname = "/admin/venues";
    rerender(panel(Blank));
    expect(await screen.findByText(adminContent.noAccess)).toBeTruthy();
    expect(askedWho()).toBe(2);
  });

  it("keeps the page when asking again fails", async () => {
    allow("dashboard.view", "venues.view");
    const { rerender } = render(panel(Blank));
    await screen.findByText("The page");
    answers["GET /admin/me"] = { status: 500, code: "test.down" };
    pathname = "/admin/venues";
    rerender(panel(Blank));
    await waitFor(() => expect(askedWho()).toBe(2));
    await act(() => new Promise<void>((done) => setTimeout(done, 20)));
    expect(screen.getByText("The page")).toBeTruthy();
  });

  it("says a refused action isn't allowed, and hides its button", async () => {
    pathname = "/admin/notchs";
    allow("notchs.view", "notchs.delete");
    vi.stubGlobal("prompt", () => "Test reason");
    render(panel(AdminNotchs));
    const remove = await screen.findByRole("button", {
      name: adminContent.notchs.remove,
    });
    allow("notchs.view");
    answers[REVOKE] = { status: 403, code: "admin.permission_denied" };
    await userEvent.click(remove);
    // By the list, and as a toast in case the button took its message with it.
    expect(await screen.findAllByText(adminContent.denied)).toHaveLength(2);
    await waitFor(() =>
      expect(
        screen.queryByRole("button", { name: adminContent.notchs.remove }),
      ).toBeNull(),
    );
    expect(askedWho()).toBe(2);
  });
});
