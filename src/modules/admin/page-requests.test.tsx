import { render, screen } from "@testing-library/react";
import type { ComponentType } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { fakeApi, settled } from "@/test/fake-api";

import { adminContent } from "./content";
import {
  adminMe,
  venueDetail,
  venueRedemptions,
  venueScans,
} from "./test-data";
import {
  AdminApplications,
  AdminAuditLog,
  AdminClaims,
  AdminCustomers,
  AdminDashboard,
  AdminGate,
  AdminLogin,
  AdminNotchs,
  AdminProfile,
  AdminRedemptions,
  AdminRewards,
  AdminSetPassword,
  AdminRoles,
  AdminShell,
  AdminSystem,
  AdminTeam,
  AdminVenueDetailPage,
  AdminVenues,
} from "./index";

let pathname = "/admin";
const router = { push: vi.fn(), replace: vi.fn() };
vi.mock("next/navigation", () => ({
  usePathname: () => pathname,
  useRouter: () => router,
  useSearchParams: () => new URLSearchParams(),
}));

afterEach(() => {
  pathname = "/admin";
  vi.unstubAllGlobals();
});

/** Test data only. */
const application = (id: string, city: string, status = "pending") => ({
  id,
  application_code: `APP-${id}`,
  status,
  venue_name: `Test Cafe ${id}`,
  category: "cafe",
  city_id: city,
  google_maps_url: "https://test.example",
  landmark: null,
  contact_name: "Test",
  email: "t@test.example",
  phone: "0",
  notes: null,
  created_at: "2026-12-24T08:00:00Z",
});
const page = (items: unknown[] = []) => ({
  items,
  total: items.length,
  page: 1,
  size: 20,
  pages: 1,
});
const answers = (role: "admin" | "reviewer" = "admin", applications: unknown[] = []) => ({
  "/admin/me": adminMe(role),
  "/admin/overview": {
    calculated_at: "2026-12-24T08:00:00Z",
    venues_live: 0,
    venues_signed: 0,
    venues_paused: 0,
    applications_pending: 0,
    customers: 0,
    new_customers_last_7_days: 0,
    notchs_today: 0,
    notchs_last_7_days: 0,
    scans_refused_today: 0,
  },
  "/admin/venue-applications": page(applications),
  "/admin/claims": page(),
  "/admin/customers": page(),
  "/admin/notchs": page(),
  "/admin/venues": page(),
  "/admin/venues/VEN-TEST0001": venueDetail,
  "/admin/venues/VEN-TEST0001/redemptions": venueRedemptions,
  "/admin/venues/VEN-TEST0001/scans": venueScans,
  "/admin/redemptions": { ...page(), totals: venueRedemptions.totals },
  "/admin/rewards": page(),
  "/admin/rewards/access-requests": page(),
  "/admin/audit-logs": page(),
  "/admin/users": [],
  "/admin/roles": [],
  "/admin/permissions": [],
  "/admin/venue-permissions": [],
  "/admin/venue-roles": [],
  "/dropdowns/areas": [],
});

async function open(Screen: ComponentType, api: object, inPanel = true) {
  const calls = fakeApi({ ...api });
  render(
    inPanel ? (
      <AdminGate>
        <AdminShell>
          <Screen />
        </AdminShell>
      </AdminGate>
    ) : (
      <Screen />
    ),
  );
  const made = await settled(calls);
  // The query says which page or filter; only the path matters here.
  return made.map((call) => call.split("?")[0]).sort();
}

const ME = "GET /admin/me";
const LIST = "GET /admin/venue-applications";
const AREAS = "GET /dropdowns/areas";

describe("each admin page asks the API only for what it shows", () => {
  it.each<[string, ComponentType, string[]]>([
    ["overview", AdminDashboard, ["GET /admin/overview"]],
    ["applications", AdminApplications, [LIST]],
    ["audit log", AdminAuditLog, ["GET /admin/audit-logs"]],
    ["claims", AdminClaims, ["GET /admin/claims"]],
    ["customers", AdminCustomers, ["GET /admin/customers"]],
    ["Notchs", AdminNotchs, ["GET /admin/notchs"]],
    ["my profile", AdminProfile, []],
    ["venues", AdminVenues, ["GET /admin/venues"]],
    [
      "one venue",
      () => <AdminVenueDetailPage code="VEN-TEST0001" />,
      [
        "GET /admin/venues/VEN-TEST0001",
        "GET /admin/venues/VEN-TEST0001/redemptions",
        "GET /admin/venues/VEN-TEST0001/scans",
      ],
    ],
    [
      "rewards",
      AdminRewards,
      ["GET /admin/rewards", "GET /admin/rewards/access-requests"],
    ],
    ["redemptions", AdminRedemptions, ["GET /admin/redemptions"]],
    ["team", AdminTeam, ["GET /admin/roles", "GET /admin/users"]],
    ["roles", AdminRoles, ["GET /admin/permissions", "GET /admin/roles", "GET /admin/venue-permissions", "GET /admin/venue-roles"]],
  ])("%s", async (_name, Screen, expected) => {
    expect(await open(Screen, answers())).toEqual([...expected, ME].sort());
  });

  it.each<[string, ComponentType]>([
    ["/admin/audit-log", AdminAuditLog],
    ["/admin/redemptions", AdminRedemptions],
    ["/admin/users", AdminTeam],
    ["/admin/roles", AdminRoles],
    ["/admin/system", AdminSystem],
  ])("%s asks a reviewer for nothing", async (path, Screen) => {
    pathname = path;
    expect(await open(Screen, answers("reviewer"))).toEqual([ME]);
    expect(screen.getByText(adminContent.noAccess)).toBeTruthy();
  });

  it.each([
    ["login", AdminLogin],
    ["set password", AdminSetPassword],
  ])("%s asks for nothing", async (_name, Screen) => {
    expect(await open(Screen, answers(), false)).toEqual([]);
  });

  it("applications: one call per city, not per application", async () => {
    const list = [
      application("1", "city-a"),
      application("2", "city-a"),
      application("3", "city-b"),
    ];
    const made = await open(AdminApplications, answers("admin", list));
    expect(made).toEqual([ME, LIST, AREAS, AREAS]);
  });

  it("applications: no areas when there is nothing to approve", async () => {
    const reviewed = [application("1", "city-a", "approved")];
    expect(await open(AdminApplications, answers("admin", reviewed))).toEqual([
      ME,
      LIST,
    ]);
    const waiting = [application("1", "city-a")];
    expect(await open(AdminApplications, answers("reviewer", waiting))).toEqual(
      [ME, LIST],
    );
  });
});
