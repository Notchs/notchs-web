import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

import { fakeApi, settled } from "@/test/fake-api";

import { dashboardContent } from "./content";
import {
  ClaimScreen,
  HomeScreen,
  NotchsScreen,
  NotificationsScreen,
  PassportShell,
  PlaceScreen,
  ProfileScreen,
  RankScreen,
  RewardsScreen,
} from "./index";

const router = { push: vi.fn(), replace: vi.fn() };
vi.mock("next/navigation", () => ({
  usePathname: () => "/passport",
  useRouter: () => router,
}));

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

/** Test data only. */
const city = { id: "city-test", name: "Ahmedabad" };
const place = {
  venue_code: "VEN-TEST0001",
  venue_name: "Test Cafe",
  area: null,
  city: "Ahmedabad",
  visits: 1,
  first_visit: "2026-12-24",
  last_visit: "2026-12-24",
};
const answers = {
  "/me": {
    name: "Test Person",
    handle: "test",
    phone: null,
    photo_url: null,
    city,
    area: null,
    is_public: false,
    founding_member_number: null,
    instagram_handle: null,
    show_instagram_to_venues: false,
    member_since: "2026-12-01T00:00:00Z",
    age: {
      birth_date: null,
      age_range: null,
      confirmed_18_plus_at: null,
      consent_text: "Test",
      consent_version: "1",
    },
    totals: { total_notchs: 1, places: 1, points: 10 },
  },
  "/me/home": {
    month: "2026-12",
    notchs_this_month: 1,
    rank: null,
    next_step: null,
    unnotched: null,
  },
  "/me/reward": {
    month: "2026-12",
    new_cafes: 1,
    new_cafes_needed: 5,
    qualifies_for_reward: false,
    reward_amount_rupees: 100,
  },
  "/me/notches": {
    items: [
      {
        notch_number: 1,
        venue_name: "Test Cafe",
        venue_area: null,
        category: "cafe",
        colour: "#123456",
        visit_date: "2026-12-24",
        visited_at: new Date().toISOString(),
        visit_number_here: 1,
        points: 10,
      },
    ],
    total: 1,
    page: 1,
    size: 50,
    pages: 1,
  },
  "/me/places": [
    {
      category: "cafe",
      category_name: "café",
      colour: "#123456",
      places: 1,
      visits: 1,
      venues: [place],
    },
  ],
  "/me/notches/by-location": [],
  "/me/rewards": { points_per_visit: 10, ready_count: 0, places: [] },
  "/me/claims": [],
  "/me/referral": {
    invite_code: "test",
    invite_link: "https://test.example",
    star_points: 0,
    friends_invited: 0,
    friends_notched: 0,
    invited_by: null,
    can_add_inviter: false,
  },
  "/leaderboards/me": {
    city_id: city.id,
    is_public: false,
    month: null,
    all_time: null,
    points_counted_percent: 100,
    rank_drops_on: null,
  },
  "/leaderboards": {
    city_id: city.id,
    period: "month",
    total_people_ranked: 0,
    leaders: [],
  },
  "/dropdowns/areas": [],
};

async function open(page: ReactNode) {
  const calls = fakeApi(answers);
  const view = render(<PassportShell>{page}</PassportShell>);
  return { calls, view, made: await settled(calls) };
}

const ME = "GET /me";

describe("each passport page asks the API only for what it shows", () => {
  it.each<[string, ReactNode, string[]]>([
    [
      "home",
      <HomeScreen key="home" />,
      [
        "GET /me/home",
        "GET /me/notches?page=1&size=4",
        "GET /me/places",
        "GET /me/reward",
      ],
    ],
    ["My Notchs", <NotchsScreen key="notchs" />, ["GET /me/places"]],
    ["claim", <ClaimScreen key="claim" />, ["GET /me/claims"]],
    [
      "place",
      <PlaceScreen key="place" id="VEN-TEST0001" />,
      ["GET /me/notches?page=1&size=50", "GET /me/places", "GET /me/rewards"],
    ],
    [
      "rewards",
      <RewardsScreen key="rewards" />,
      ["GET /me/places", "GET /me/reward", "GET /me/rewards"],
    ],
    [
      "leaderboard",
      <RankScreen key="rank" />,
      [
        "GET /leaderboards/me",
        "GET /leaderboards?city_id=city-test&period=month&limit=50",
      ],
    ],
    ["notifications", <NotificationsScreen key="bell" />, []],
    [
      "profile",
      <ProfileScreen key="profile" />,
      [
        "GET /dropdowns/areas?city_id=city-test",
        "GET /me/notches?page=1&size=1",
        "GET /me/referral",
      ],
    ],
  ])("%s", async (_name, page, expected) => {
    const { made } = await open(page);
    expect(made).toEqual([...expected, ME].sort());
  });

  it("My Notchs: switching views doesn't load the places again", async () => {
    const { calls } = await open(<NotchsScreen />);
    calls.length = 0;
    const user = userEvent.setup();
    const { views } = dashboardContent.notchs;
    await user.click(screen.getByText(views.timeline));
    expect(await settled(calls)).toEqual(["GET /me/notches?page=1&size=20"]);
    await user.click(screen.getByText(views.places));
    expect(await settled(calls)).toHaveLength(1);
  });

  it("profile gets a new picture link once the old one is ageing", async () => {
    const { calls, view } = await open(<NotificationsScreen />);
    calls.length = 0;
    const later = Date.now() + 11 * 60_000;
    vi.spyOn(Date, "now").mockReturnValue(later);
    view.rerender(
      <PassportShell>
        <ProfileScreen />
      </PassportShell>,
    );
    expect((await settled(calls)).filter((call) => call === ME)).toHaveLength(1);
  });
});
