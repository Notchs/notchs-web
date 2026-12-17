import type {
  ActivitySeries,
  CityStanding,
  DateRangeKey,
  DateRangeOption,
  VenueTrial,
} from "../types";

/** "Now" on the main screens: the example venue's trial ends on 14 Jan. */
export const MOCK_NOW = "2026-12-16T12:33:30+05:30";
/** "Now" for the older example guests, reviews and analytics. */
export const MOCK_AS_OF = "2026-11-01T18:13:00+05:30";
export const MOCK_VENUE_NAME = "Kahwa House";
export const MOCK_COUNTER_NAME = "Till phone";

export const dateRanges: DateRangeOption[] = [
  { key: "month", label: "November 2026", comparisonLabel: "vs October" },
  { key: "7d", label: "Last 7 days", comparisonLabel: "vs previous 7 days" },
  { key: "30d", label: "Last 30 days", comparisonLabel: "vs previous 30 days" },
];

const WEEK_VISITS = [12, 16, 20, 24, 16, 11, 13];
const WEEK_VIEWS = [170, 150, 180, 230, 210, 140, 160];
const asOf = new Date(MOCK_AS_OF);

function dayLabels(count: number, options: Intl.DateTimeFormatOptions) {
  return Array.from({ length: count }, (_, index) => {
    const day = new Date(asOf);
    day.setDate(asOf.getDate() - (count - 1 - index));
    return day.toLocaleDateString("en-IN", {
      ...options,
      timeZone: "Asia/Kolkata",
    });
  });
}

const series30 = (value: (index: number) => number) =>
  Array.from({ length: 30 }, (_, index) => value(index));

const growingVisits = (index: number) =>
  WEEK_VISITS[(index + 5) % 7] * (0.78 + index * 0.009);

/** November, day by day. Every November total on every screen comes from here. */
const NOVEMBER_VISITS = [
  11, 5, 7, 8, 9, 11, 13, 12, 7, 8, 9, 10, 11, 14, 13, 8, 8, 10, 11, 11, 15, 14,
  9, 9, 10, 11, 12, 15, 13, 8,
];
const NOVEMBER_NEW = [
  5, 3, 3, 3, 4, 5, 6, 5, 3, 3, 4, 4, 4, 6, 5, 3, 3, 4, 4, 5, 6, 5, 4, 4, 4, 4,
  5, 6, 5, 3,
];
const total = (values: number[]) => values.reduce((a, b) => a + b, 0);

export const novemberWeeks = [
  ["1–7 Nov", 0, 7],
  ["8–14", 7, 14],
  ["15–21", 14, 21],
  ["22–28", 21, 28],
  ["29–30", 28, 30],
].map(([label, from, to]) => ({
  label: String(label),
  visits: total(NOVEMBER_VISITS.slice(Number(from), Number(to))),
  newVisits: total(NOVEMBER_NEW.slice(Number(from), Number(to))),
  partial: Number(to) - Number(from) < 7,
}));

export const november = {
  visits: total(NOVEMBER_VISITS),
  newCustomers: total(NOVEMBER_NEW),
  customers: 214,
  returningPeople: 86,
  rewardsGiven: 18,
  pointsSpent: 820,
  rewardsCost: 538,
};

export const AVERAGE_BILL = 240;
export const POINTS_HELD = 4860;
export const GUESTS_WITH_POINTS = 187;

export const trial: VenueTrial = {
  daysLeft: 29,
  startedOn: "14 Oct",
  endsOn: "14 Jan",
  endsOnLong: "14 Jan 2027",
  percentUsed: 68,
};

export const standing: CityStanding = {
  topPercent: 12,
  rank: 7,
  of: 58,
  move: 2,
  city: "Ahmedabad",
  category: "cafés",
};

/** Since the venue joined: October, November and December so far. */
export const soFar = { october: 264, november: november.visits, december: 165 };
export const soFarVisits = total(Object.values(soFar));

export const activityByRange: Record<DateRangeKey, ActivitySeries> = {
  month: {
    labels: NOVEMBER_VISITS.map((_, index) => `${index + 1} Nov`),
    visits: NOVEMBER_VISITS,
    previousVisits: series30((i) => (i % 5 === 4 ? 8 : 9)),
    newVisitors: NOVEMBER_NEW,
    newVisitorsPrevious: 117,
    uniqueGuests: november.customers,
    returningRate: 40,
    returningRatePrevious: 36,
    profileViews: series30((i) =>
      Math.round(WEEK_VIEWS[(i + 6) % 7] * (0.42 + i * 0.004)),
    ),
    profileViewsPrevious: 2100,
    rating: 4.6,
    ratingPrevious: 4.4,
    ratingCount: 38,
  },
  "7d": {
    labels: dayLabels(7, { weekday: "short", day: "numeric" }),
    visits: WEEK_VISITS,
    previousVisits: [9, 14, 17, 19, 14, 10, 12],
    newVisitors: [3, 5, 6, 6, 4, 3, 4],
    newVisitorsPrevious: 27,
    uniqueGuests: 86,
    returningRate: 64,
    returningRatePrevious: 58,
    profileViews: WEEK_VIEWS,
    profileViewsPrevious: 1010,
    rating: 4.7,
    ratingPrevious: 4.5,
    ratingCount: 9,
  },
  "30d": {
    labels: dayLabels(30, { day: "numeric", month: "short" }),
    visits: series30((i) => Math.round(growingVisits(i))),
    previousVisits: series30((i) =>
      Math.round(WEEK_VISITS[(i + 1) % 7] * (0.7 + i * 0.006)),
    ),
    newVisitors: series30((i) =>
      Math.max(1, Math.round(growingVisits(i) * (0.3 - i * 0.002))),
    ),
    newVisitorsPrevious: 98,
    uniqueGuests: 312,
    returningRate: 61,
    returningRatePrevious: 55,
    profileViews: series30((i) =>
      Math.round(WEEK_VIEWS[(i + 5) % 7] * (0.85 + i * 0.006)),
    ),
    profileViewsPrevious: 4100,
    rating: 4.6,
    ratingPrevious: 4.4,
    ratingCount: 38,
  },
};

export const returningWeekly = [
  { label: "13 Sep", value: 48 },
  { label: "20 Sep", value: 51 },
  { label: "27 Sep", value: 50 },
  { label: "4 Oct", value: 55 },
  { label: "11 Oct", value: 57 },
  { label: "18 Oct", value: 58 },
  { label: "25 Oct", value: 61 },
  { label: "1 Nov", value: 64 },
];

export const discoveryByRange = {
  month: { seen: 33900, directions: 742, saves: 281 },
  "7d": { seen: 8420, directions: 186, saves: 74 },
  "30d": { seen: 33900, directions: 742, saves: 281 },
} as const;

export const cohorts = [
  { month: "Aug", guests: 74, retention: [100, 42, 31] },
  { month: "Sep", guests: 96, retention: [100, 38] },
  { month: "Oct", guests: 128, retention: [100] },
];
