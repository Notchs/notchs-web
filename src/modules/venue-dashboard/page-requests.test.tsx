import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentType } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { fakeApi, settled } from "@/test/fake-api";

import { content } from "./content";
import {
  BillingScreen,
  ComplaintsScreen,
  ContentScreen,
  CounterScreen,
  DiscoverScreen,
  FoundingVenueScreen,
  MoreScreen,
  NotchCardScreen,
  OverviewScreen,
  ProfileScreen,
  RevenueScreen,
  RewardsScreen,
  SettingsScreen,
  SignsScreen,
  TeamScreen,
  VenueShell,
  VerifyScreen,
  VisitsScreen,
} from "./index";

vi.mock("next/navigation", () => ({
  usePathname: () => "/venue",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

afterEach(() => vi.unstubAllGlobals());

/** Test data only. */
const counter = {
  counter_name: "Test counter",
  paired: true,
  paired_at: "2026-12-01T08:00:00Z",
  last_seen_at: "2026-12-24T08:00:00Z",
  online: true,
  code_changes_every_seconds: 30,
};
const waitingClaim = {
  redemption_code: "RDM-TEST0001",
  code: "4821",
  reward_name: "Free Test Coffee",
  points: 50,
  guest_number: 1,
  status: "waiting",
  claimed_at: "2026-12-24T08:00:00Z",
  expires_at: "2099-12-24T08:10:00Z",
  visit_number_here: 5,
  customer_since: "2026-11-02",
  balance_before: 50,
  balance_after: 0,
  reject_reason: null,
  closed_at: null,
};
const answers = () => ({
  "/venue/me": {
    name: "Test Owner",
    email: "owner@test.example",
    role: "owner",
    venue: { name: "Test Cafe", venue_code: "VEN-TEST0001", status: "live" },
    waiting_codes: 0,
  },
  "/venue/insights/overview": {
    calculated_at: "2026-12-24T08:01:00Z",
    stage: "live",
    activity: {
      daily_visits: [{ day: "2026-12-24", visits: 2, new_guests: 1 }],
      previous_daily_visits: [{ day: "2026-12-17", visits: 1, new_guests: 1 }],
      visits: 2,
      visits_previous: 1,
      new_guests: 1,
      new_guests_previous: 1,
      unique_guests: 2,
      returning_rate: 50,
      returning_rate_previous: 0,
    },
    counter: {
      paired: true,
      online: true,
      last_seen_at: "2026-12-24T08:00:00Z",
      last_verified_visit_at: "2026-12-24T07:00:00Z",
    },
    first_days: { verified_visits: 2, visits_target: 10 },
    recent_scans: [],
  },
  "/venue/insights/scans": {
    scan_totals: { total_scans: 0, verified: 0, refused: {} },
    scans: [],
  },
  "/venue/rewards": {
    rewards_enabled: false,
    access_requested_at: null,
    month: "2026-12",
    month_name: "December",
    rules: { points_per_visit: 10, counted_visits_per_day: 1 },
    this_month: {
      visits: 0,
      rewards_given: 0,
      points_spent: 0,
      points_earned: 0,
    },
    points_customers_hold: 0,
    customers_close_to_reward: 0,
    rewards: [],
  },
  "/venue/redemptions": { waiting_count: 0, redemptions: [] },
  "/venue/counter": counter,
  "/venue/profile": {
    venue_code: "VEN-TEST0001",
    name: "Test Cafe",
    category: "cafe",
    category_name: "café",
    scan_code: "TEST",
    status: "live",
    city: "Ahmedabad",
    area_id: null,
    area: null,
    address: null,
    landmark: null,
    tagline: null,
    full_description: null,
    menu_url: null,
    website_url: null,
    instagram_handle: null,
    contact_phone: null,
    amenities: [],
    visible_on_discover: true,
    opening_hours: null,
    area_options: [],
    amenity_options: [],
  },
  "/venue/billing": {
    amount_due_paise: 0,
    free_months: 3,
    founding_number: 7,
    founding_spots: 100,
    founding_spots_left: 93,
    founding_discount_percent: 25,
    category_name: "café",
  },
});

async function open(Screen: ComponentType, api: object = answers()) {
  const calls = fakeApi({ ...api });
  render(
    <VenueShell>
      <Screen />
    </VenueShell>,
  );
  return { calls, made: await settled(calls) };
}

const ME = "GET /venue/me";

describe("each venue page asks the API only for what it shows", () => {
  it.each<[string, ComponentType, string[]]>([
    ["overview", OverviewScreen, ["GET /venue/insights/overview?range=7d"]],
    ["visits", VisitsScreen, ["GET /venue/insights/scans?range=7d"]],
    ["Notch Card", NotchCardScreen, []],
    ["founding venue", FoundingVenueScreen, []],
    ["discover", DiscoverScreen, []],
    ["rewards", RewardsScreen, ["GET /venue/rewards"]],
    ["verify", VerifyScreen, ["GET /venue/redemptions"]],
    ["revenue", RevenueScreen, []],
    ["complaints", ComplaintsScreen, []],
    ["more", MoreScreen, []],
    [
      "counter",
      CounterScreen,
      ["GET /venue/counter", "GET /venue/insights/overview?range=7d"],
    ],
    ["counter signs", SignsScreen, []],
    ["billing", BillingScreen, ["GET /venue/billing"]],
    ["profile", ProfileScreen, ["GET /venue/billing", "GET /venue/profile"]],
    ["edit profile", ContentScreen, ["GET /venue/profile"]],
    ["team", TeamScreen, []],
    ["settings", SettingsScreen, []],
  ])("%s", async (_name, Screen, expected) => {
    const { made } = await open(Screen);
    expect(made).toEqual([...expected, ME].sort());
  });

  it("counter without a phone: no numbers", async () => {
    const { made } = await open(CounterScreen, {
      ...answers(),
      "/venue/counter": { ...counter, paired: false, online: false },
    });
    expect(made).toEqual(["GET /venue/counter", ME]);
    expect(screen.getByText(content.counter.noneTitle)).toBeTruthy();
  });

  it("settings shows the login's email from the session", async () => {
    await open(SettingsScreen);
    expect(screen.getByText("owner@test.example")).toBeTruthy();
  });

  it("profile shows the founding badge", async () => {
    await open(ProfileScreen);
    expect(screen.getByText("Founding #7")).toBeTruthy();
  });

  it("giving a reward loads the list and the badge once each", async () => {
    const api = answers();
    api["/venue/me"].waiting_codes = 1;
    const state: Record<string, unknown> = {
      ...api,
      "/venue/redemptions": { waiting_count: 1, redemptions: [waitingClaim] },
      "/venue/redemptions/check": { result: "valid", redemption: waitingClaim },
      "/venue/redemptions/RDM-TEST0001/give": {},
    };
    const calls = fakeApi(state);
    render(
      <VenueShell>
        <VerifyScreen />
      </VenueShell>,
    );
    await settled(calls);
    const user = userEvent.setup();
    await user.click(document.querySelector("input")!);
    await user.keyboard("4821{Enter}");
    await settled(calls);
    calls.length = 0;
    state["/venue/redemptions"] = { waiting_count: 0, redemptions: [] };
    state["/venue/me"] = { ...api["/venue/me"], waiting_codes: 0 };
    await user.click(
      screen.getByRole("button", { name: content.verify.confirm }),
    );
    expect(await settled(calls)).toEqual([
      ME,
      "GET /venue/redemptions",
      "POST /venue/redemptions/RDM-TEST0001/give",
    ]);
  });
});
