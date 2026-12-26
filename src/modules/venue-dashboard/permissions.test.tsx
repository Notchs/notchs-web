import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentType } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { venueRoutes } from "@/config/routes";

import { content } from "./content";
import {
  CounterScreen,
  ProfileScreen,
  RewardsScreen,
  SettingsScreen,
  VenueShell,
  VerifyScreen,
} from "./index";

let pathname = "/venue";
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
const me = (permissions?: string[]) => ({
  data: {
    name: "Test Owner",
    email: "owner@test.example",
    role: "owner",
    venue: { name: "Test Cafe", venue_code: "VEN-TEST0001", status: "live" },
    waiting_codes: 0,
    permissions,
  },
});
const AT = "2026-12-20T08:00:00Z";
const reward = (code: string, status: string) => ({
  reward_code: code,
  name: `Free Test ${status}`,
  points_needed: 50,
  visits_needed: 5,
  cost_rupees: null,
  daily_limit: null,
  note: null,
  status,
  is_on: true,
  given_this_month: 0,
  switched_at: null,
  sent_at: AT,
  reviewed_at: AT,
  review_note: "Test note",
});
const rewards = (enabled = true) => ({
  data: {
    rewards_enabled: enabled,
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
    rewards: enabled
      ? [reward("RWD-TEST0001", "live"), reward("RWD-TEST0002", "rejected")]
      : [],
  },
});

const allow = (...permissions: string[]) => {
  answers["GET /venue/me"] = me(permissions);
};

beforeEach(() => {
  pathname = "/venue";
  router.replace.mockReset();
  calls = [];
  answers = {
    "GET /venue/rewards": rewards(),
    "GET /venue/redemptions": { data: { waiting_count: 0, redemptions: [] } },
    "GET /venue/counter": {
      data: {
        counter_name: "Test counter",
        paired: true,
        paired_at: AT,
        last_seen_at: AT,
        online: true,
        code_changes_every_seconds: 30,
      },
    },
    "GET /venue/profile": {
      data: {
        venue_code: "VEN-TEST0001",
        name: "Test Cafe",
        category: "cafe",
        category_name: "café",
        scan_code: "TEST",
        status: "live",
        city: "Testville",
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
    },
  };
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit = {}) => {
      const call = `${init.method ?? "GET"} ${url.replace("/api/v1", "").split("?")[0]}`;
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

const Blank = () => <main>The page</main>;
const site = (Screen: ComponentType) => (
  <VenueShell>
    <Screen />
  </VenueShell>
);
const button = (name: string) => screen.queryByRole("button", { name });
const link = (name: string) => screen.queryAllByRole("link", { name });
const askedWho = () => calls.filter((call) => call === "GET /venue/me").length;

describe("the menu", () => {
  it("lists only what the login can view; Settings always", async () => {
    pathname = "/venue/settings";
    allow("rewards.view", "counter_phone.view");
    render(site(Blank));
    await screen.findByText("The page");
    expect(link("Rewards").length).toBeGreaterThan(0);
    expect(link("Counter & QR").length).toBeGreaterThan(0);
    for (const name of [
      "Overview",
      "Today",
      "Verify reward code",
      "Visits & customers",
      "Revenue",
      "Notch Card",
      "City map & ranking",
      "Plan & billing",
    ])
      expect(link(name)).toEqual([]);
    // The venue's card opens Settings when its profile can't be seen.
    expect(link(content.shell.settings)).toHaveLength(1);
    const [card] = screen.getAllByRole("link", { name: /Test Cafe/ });
    expect(card.getAttribute("href")).toBe(venueRoutes.settings);
  });

  it("shows everything when the API has no venue roles yet", async () => {
    answers["GET /venue/me"] = me();
    render(site(Blank));
    await screen.findByText("The page");
    expect(link("Overview").length).toBeGreaterThan(0);
    expect(link("Plan & billing").length).toBeGreaterThan(0);
  });
});

describe("opening a page", () => {
  it.each([
    "/venue/visits",
    "/venue/rewards",
    "/venue/counter/signs",
    "/venue/content",
    // As the browser sees them on the venue host.
    "/billing",
    "/verify",
  ])("%s without its tick says so and asks for nothing", async (path) => {
    pathname = path;
    allow("profile.view");
    render(site(RewardsScreen));
    expect(await screen.findByText(content.common.noAccess)).toBeTruthy();
    expect(calls).toEqual(["GET /venue/me"]);
    expect(router.replace).not.toHaveBeenCalled();
  });

  it.each([
    [["profile.view", "rewards.view"], venueRoutes.rewards],
    [["profile.view"], venueRoutes.profile],
    [["menu_tags.view"], venueRoutes.settings],
    [[], venueRoutes.settings],
  ])("lands a login with %j on %s", async (permissions, landing) => {
    allow(...permissions);
    render(site(Blank));
    await waitFor(() =>
      expect(router.replace).toHaveBeenCalledExactlyOnceWith(landing),
    );
    expect(screen.queryByText("The page")).toBeNull();
  });

  it("Settings says access is limited only when nothing opens", async () => {
    pathname = "/venue/settings";
    allow();
    const { unmount } = render(site(SettingsScreen));
    expect(await screen.findByText(content.settings.limited)).toBeTruthy();
    expect(screen.getByText("owner@test.example")).toBeTruthy();
    expect(screen.queryByText(content.settings.exportVisits)).toBeNull();
    unmount();

    allow("insights.view");
    render(site(SettingsScreen));
    expect(await screen.findByText(content.settings.exportVisits)).toBeTruthy();
    expect(screen.queryByText(content.settings.limited)).toBeNull();
  });
});

describe("buttons follow their own tick", () => {
  const { counter, rewards: copy, verify } = content;

  it("counter: pair, rename and remove; no numbers without insights", async () => {
    pathname = "/venue/counter";
    allow("counter_phone.view");
    const { unmount } = render(site(CounterScreen));
    expect((await screen.findAllByText("Test counter")).length).toBeTruthy();
    for (const name of [counter.pairNew, counter.rename, counter.removePhone])
      expect(button(name)).toBeNull();
    expect(calls).not.toContain("GET /venue/insights/overview");
    expect(screen.queryByText(counter.details.lastVisit)).toBeNull();
    expect(screen.queryByText(counter.checklist.liveTest)).toBeNull();
    unmount();

    allow("counter_phone.view", "counter_phone.edit");
    render(site(CounterScreen));
    await screen.findAllByText("Test counter");
    expect(button(counter.rename)).toBeTruthy();
    expect(button(counter.pairNew)).toBeNull();
    expect(button(counter.removePhone)).toBeNull();
  });

  it("rewards: suggesting needs create; switching and resending, edit", async () => {
    pathname = "/venue/rewards";
    allow("rewards.view", "rewards.create");
    const { unmount } = render(site(RewardsScreen));
    await screen.findByText("Free Test live");
    expect(button(copy.form.send)).toBeTruthy();
    expect(button(copy.editAgain)).toBeNull();
    expect(screen.queryByRole("switch")).toBeNull();
    unmount();

    allow("rewards.view", "rewards.edit");
    render(site(RewardsScreen));
    await screen.findByText("Free Test live");
    expect(screen.getByRole("switch")).toBeTruthy();
    expect(button(copy.form.send)).toBeNull();
    Element.prototype.scrollIntoView = vi.fn();
    await userEvent.click(button(copy.editAgain)!);
    expect(button(copy.form.send)).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByLabelText(copy.form.name));
  });

  it("asking for rewards needs create", async () => {
    pathname = "/venue/rewards";
    answers["GET /venue/rewards"] = rewards(false);
    allow("rewards.view", "rewards.edit");
    render(site(RewardsScreen));
    await screen.findByText(copy.unavailableTitle);
    expect(button(copy.earlyAccess)).toBeNull();
  });

  it("checking a code needs redemptions.edit", async () => {
    pathname = "/venue/verify";
    allow("redemptions.view");
    const { unmount } = render(site(VerifyScreen));
    await screen.findByText(verify.todayEmpty);
    expect(button(verify.check)).toBeNull();
    unmount();

    allow("redemptions.view", "redemptions.edit");
    render(site(VerifyScreen));
    await screen.findByText(verify.todayEmpty);
    expect(button(verify.check)).toBeTruthy();
  });

  it("the profile can be read without editing or billing", async () => {
    pathname = "/venue/profile";
    allow("profile.view");
    render(site(ProfileScreen));
    await screen.findByRole("heading", { level: 2, name: "Test Cafe" });
    expect(link(content.venuePage.profilePage.edit)).toEqual([]);
    expect(link(content.venuePage.profilePage.addIt)).toEqual([]);
    expect(calls.sort()).toEqual(["GET /venue/me", "GET /venue/profile"]);
  });
});

describe("a role changed while a page is open", () => {
  it("asks again on each page, and keeps the page if that fails", async () => {
    pathname = "/venue/rewards";
    allow("rewards.view", "billing.view");
    const { rerender } = render(site(Blank));
    await screen.findByText("The page");
    answers["GET /venue/me"] = { status: 500, code: "test.down" };
    pathname = "/venue/billing";
    rerender(site(Blank));
    await waitFor(() => expect(askedWho()).toBe(2));
    expect(screen.getByText("The page")).toBeTruthy();
    expect(screen.queryByText(content.common.noAccess)).toBeNull();
  });

  it("says a refused action isn't allowed, and hides its button", async () => {
    pathname = "/venue/rewards";
    allow("rewards.view", "rewards.edit");
    render(site(RewardsScreen));
    const toggle = await screen.findByRole("switch");
    allow("rewards.view");
    answers["PATCH /venue/rewards/RWD-TEST0001"] = {
      status: 403,
      code: "venue.permission_denied",
    };
    await userEvent.click(toggle);
    expect(await screen.findByText(content.common.refused)).toBeTruthy();
    await waitFor(() => expect(screen.queryByRole("switch")).toBeNull());
    expect(screen.queryByText("API words")).toBeNull();
    expect(askedWho()).toBe(2);
  });
});
