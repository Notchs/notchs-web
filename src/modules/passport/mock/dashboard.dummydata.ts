/*
 * Example data for the passport dashboard (points per place + City XP), from
 * the Passport Flow design. The API doesn't serve this model yet, so every
 * page that uses it says "Example data". Every name and number is invented.
 */

export type PlaceKind = "cafe" | "turf" | "event";

export type PlaceReward = {
  name: string;
  cost: number;
  /** The venue paused it for now. */
  paused?: boolean;
};

export type DashPlace = {
  id: string;
  name: string;
  area: string;
  kind: PlaceKind;
  visits: number;
  /** Points to spend at this place only. */
  points: number;
  rewards: readonly PlaceReward[];
  /** Not on Notchs right now; the points stay safe. */
  off?: boolean;
  /** Visit dates, newest first. */
  visitDates: readonly string[];
};

export type DashNotch = {
  no: number;
  placeId: string;
  when: string;
  visit: string;
  xp: number;
  thisMonth?: boolean;
};

export type RewardEvent = {
  reward: string;
  placeId: string;
  date: string;
  note: string;
  status: "given" | "returned";
};

export type RankRow = {
  name: string | null;
  handle: string | null;
  xp: number;
};

export type DashBadge = { name: string; how: string; got: boolean };

export type DashNotification = {
  id: string;
  icon: "gift" | "check" | "store" | "award" | "alert";
  title: string;
  body: string;
  when: string;
  unread: boolean;
};

export const POINTS_PER_VISIT = 10;
export const XP_NEW_PLACE = 15;
export const XP_REPEAT = 10;
export const CLAIM_MINUTES = 10;

export const exampleSummary = {
  city: "Ahmedabad",
  month: "December",
  ranked: 1284,
  quest: {
    title: "Explorer badge · 3 new cafés",
    done: 2,
    goal: 3,
    note: "Badge + bonus XP, no money",
  },
} as const;

const cafeRewards = (first: string, cost = 30): PlaceReward[] => [
  { name: first, cost },
  { name: "Free Cold Coffee", cost: 50 },
  { name: "Free Bun Maska", cost: 80 },
];

export const examplePlaces: readonly DashPlace[] = [
  {
    id: "cafe-natraj",
    name: "Cafe Natraj",
    area: "Bodakdev",
    kind: "cafe",
    visits: 5,
    points: 50,
    rewards: [
      ...cafeRewards("Free Filter Coffee"),
      { name: "Free Masala Chai", cost: 40, paused: true },
    ],
    visitDates: ["Today", "29 Nov", "19 Nov", "5 Nov", "19 Oct"],
  },
  {
    id: "brew-lab",
    name: "Brew Lab",
    area: "Prahlad Nagar",
    kind: "cafe",
    visits: 4,
    points: 40,
    rewards: [
      { name: "Free Masala Chai", cost: 30 },
      { name: "Free Cold Brew", cost: 50 },
    ],
    visitDates: ["29 Nov", "14 Nov", "2 Nov", "20 Oct"],
  },
  {
    id: "third-wave-corner",
    name: "Third Wave Corner",
    area: "Vastrapur",
    kind: "cafe",
    visits: 4,
    points: 10,
    rewards: [{ name: "Free Cutting Chai", cost: 30 }],
    visitDates: ["25 Nov", "18 Nov", "9 Nov", "1 Nov"],
  },
  {
    id: "chai-adda",
    name: "Chai Adda",
    area: "Satellite",
    kind: "cafe",
    visits: 3,
    points: 30,
    rewards: [{ name: "Free Cutting Chai", cost: 30 }],
    visitDates: ["4 Dec", "21 Nov", "8 Nov"],
  },
  {
    id: "brewnest-cafe",
    name: "Brewnest Café",
    area: "Navrangpura",
    kind: "cafe",
    visits: 2,
    points: 20,
    rewards: [{ name: "Free Filter Coffee", cost: 30 }],
    visitDates: ["6 Dec", "15 Nov"],
  },
  {
    id: "kick-off-turf",
    name: "Kick Off Turf",
    area: "Bodakdev",
    kind: "turf",
    visits: 2,
    points: 20,
    rewards: [{ name: "Free 30-min extension", cost: 100 }],
    visitDates: ["27 Nov", "13 Nov"],
  },
  {
    id: "paper-plane",
    name: "Paper Plane",
    area: "Navrangpura",
    kind: "cafe",
    visits: 1,
    points: 10,
    rewards: [{ name: "Free Iced Tea", cost: 40 }],
    visitDates: ["1 Dec"],
  },
  {
    id: "old-city-kitli",
    name: "Old City Kitli",
    area: "Old City",
    kind: "cafe",
    visits: 1,
    points: 10,
    rewards: [{ name: "Free Cutting Chai", cost: 30 }],
    visitDates: ["22 Nov"],
  },
  {
    id: "rally-run-club",
    name: "Rally Run Club",
    area: "Riverfront",
    kind: "event",
    visits: 1,
    points: 10,
    rewards: [{ name: "Free race-day T-shirt", cost: 60 }],
    visitDates: ["16 Nov"],
  },
  {
    id: "chai-bar-co",
    name: "Chai Bar Co.",
    area: "Thaltej",
    kind: "cafe",
    visits: 4,
    points: 40,
    off: true,
    rewards: [{ name: "Free Masala Chai", cost: 50 }],
    visitDates: ["30 Oct", "22 Oct", "14 Oct", "8 Oct"],
  },
];

export const exampleTimeline: readonly DashNotch[] = [
  {
    no: 27,
    placeId: "cafe-natraj",
    when: "Today · 7:42 pm",
    visit: "5th visit",
    xp: 10,
    thisMonth: true,
  },
  {
    no: 26,
    placeId: "brewnest-cafe",
    when: "6 Dec",
    visit: "2nd visit",
    xp: 10,
    thisMonth: true,
  },
  {
    no: 25,
    placeId: "chai-adda",
    when: "4 Dec",
    visit: "3rd visit",
    xp: 10,
    thisMonth: true,
  },
  {
    no: 24,
    placeId: "paper-plane",
    when: "1 Dec",
    visit: "First visit",
    xp: 15,
    thisMonth: true,
  },
  { no: 23, placeId: "brew-lab", when: "29 Nov", visit: "4th visit", xp: 10 },
  {
    no: 22,
    placeId: "cafe-natraj",
    when: "29 Nov",
    visit: "4th visit",
    xp: 10,
  },
  {
    no: 21,
    placeId: "kick-off-turf",
    when: "27 Nov",
    visit: "2nd visit",
    xp: 10,
  },
  {
    no: 20,
    placeId: "third-wave-corner",
    when: "25 Nov",
    visit: "4th visit",
    xp: 10,
  },
];

export const exampleRewardHistory: readonly RewardEvent[] = [
  {
    reward: "Free Cutting Chai",
    placeId: "chai-adda",
    date: "9 Dec",
    note: "Out of stock. 30 points returned.",
    status: "returned",
  },
  {
    reward: "Free Masala Chai",
    placeId: "brew-lab",
    date: "2 Dec",
    note: "Code not used in 10 min. 30 points returned.",
    status: "returned",
  },
  {
    reward: "Free Cutting Chai",
    placeId: "third-wave-corner",
    date: "28 Nov",
    note: "30 points used. City XP unchanged.",
    status: "given",
  },
];

export const exampleRank: Record<"month" | "all", readonly RankRow[]> = {
  month: [
    { name: "Riya Shah", handle: "riya.eats", xp: 140 },
    { name: null, handle: null, xp: 95 },
    { name: "Dev Patel", handle: "devp", xp: 70 },
    { name: "Ishita Rao", handle: "ishita.r", xp: 50 },
    { name: null, handle: null, xp: 45 },
    { name: "Neel Desai", handle: "neel.d", xp: 40 },
    { name: "Kunal Shah", handle: "kunal.s", xp: 35 },
  ],
  all: [
    { name: "Riya Shah", handle: "riya.eats", xp: 610 },
    { name: "Kunal Shah", handle: "kunal.s", xp: 420 },
    { name: "Dev Patel", handle: "devp", xp: 290 },
    { name: null, handle: null, xp: 240 },
    { name: "Ishita Rao", handle: "ishita.r", xp: 205 },
    { name: "Neel Desai", handle: "neel.d", xp: 180 },
    { name: null, handle: null, xp: 150 },
  ],
};

export const exampleBadges: readonly DashBadge[] = [
  { name: "First Notch", how: "Your first verified visit.", got: true },
  {
    name: "Founding Member",
    how: "One of the first 500 people on Notchs.",
    got: true,
  },
  {
    name: "Regular",
    how: "5 visits to one place. You are the Regular at Cafe Natraj.",
    got: true,
  },
  { name: "Night Owl", how: "A Notch after 10 pm.", got: true },
  {
    name: "Explorer",
    how: "3 new cafés in one month. 2 of 3 this December.",
    got: false,
  },
  {
    name: "Cafe Hopper",
    how: "Notch 10 different cafés. You have 7.",
    got: false,
  },
];

export const exampleNotifications: readonly DashNotification[] = [
  {
    id: "n1",
    icon: "gift",
    title: "Free Cold Coffee unlocked at Cafe Natraj",
    body: "You have 50 points there. Claim it at the counter any time.",
    when: "Today",
    unread: true,
  },
  {
    id: "n2",
    icon: "check",
    title: "Notch #23 at Cafe Natraj",
    body: "+10 points there and +10 City XP.",
    when: "Today",
    unread: true,
  },
  {
    id: "n3",
    icon: "store",
    title: "Chai Bar Co. is back on Notchs",
    body: "Your 40 points there work again.",
    when: "11 Dec",
    unread: true,
  },
  {
    id: "n4",
    icon: "alert",
    title: "Free Cutting Chai at Chai Adda wasn't given",
    body: "The staff said it's out of stock. Your 30 points are back.",
    when: "9 Dec",
    unread: false,
  },
  {
    id: "n5",
    icon: "award",
    title: "You're #4 in Ahmedabad",
    body: "15 XP to #3. A new place gives +15 XP.",
    when: "8 Dec",
    unread: false,
  },
];

export const findPlace = (id: string) =>
  examplePlaces.find((place) => place.id === id);

/** The cheapest reward this place's points already cover. */
export const readyReward = (place: DashPlace) =>
  place.off
    ? undefined
    : place.rewards
        .filter((reward) => !reward.paused && reward.cost <= place.points)
        .sort((a, b) => b.cost - a.cost)[0];

/** The next reward the place's points don't cover yet. */
export const nextReward = (place: DashPlace) =>
  place.rewards
    .filter((reward) => !reward.paused && reward.cost > place.points)
    .sort((a, b) => a.cost - b.cost)[0];

export const visitsToGo = (points: number, cost: number) =>
  Math.max(0, Math.ceil((cost - points) / POINTS_PER_VISIT));

/** City XP a place has given: +15 for the first visit, +10 for each after. */
export const placeXp = (visits: number) =>
  visits > 0 ? XP_NEW_PLACE + (visits - 1) * XP_REPEAT : 0;

/** Totals worked out from the example rows, so every page agrees. */
export function exampleTotals() {
  const notchs = examplePlaces.reduce((sum, place) => sum + place.visits, 0);
  const xp = examplePlaces.reduce(
    (sum, place) => sum + placeXp(place.visits),
    0,
  );
  const month = exampleTimeline.filter((notch) => notch.thisMonth);
  const monthXp = month.reduce((sum, notch) => sum + notch.xp, 0);
  const areas = new Set(examplePlaces.map((place) => place.area)).size;
  return {
    notchs,
    places: examplePlaces.length,
    areas,
    xp,
    monthXp,
    thisMonth: month.length,
  };
}

export type RankEntry = {
  rank: number;
  name: string | null;
  handle: string | null;
  xp: number;
  me: boolean;
};

/** The example leaderboard with the customer in it. Equal XP shares a rank. */
export function exampleBoard(
  period: "month" | "all",
  me: RankRow,
): RankEntry[] {
  const rows = [
    ...exampleRank[period].map((row) => ({ ...row, me: false })),
    { ...me, me: true },
  ].sort((a, b) => b.xp - a.xp || Number(b.me) - Number(a.me));
  return rows.map((row) => ({
    ...row,
    rank: 1 + rows.filter((other) => other.xp > row.xp).length,
  }));
}
