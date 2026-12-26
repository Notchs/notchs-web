import type { Metadata } from "next";

import { venueRoutes } from "@/config/routes";

import type { IconName } from "@/shared/components/dashboard/icon";
import type {
  AttentionKind,
  ComplaintStatus,
  CounterChecklistKey,
  CustomerSegment,
  PlanChoice,
  RedemptionStatus,
  RejectReason,
  SetupStepKey,
  VisitKind,
} from "./types";

/** The kinds of place a venue can pick on its profile. */
export const VENUE_CATEGORIES = [
  "Cafe",
  "Restaurant",
  "Rooftop Cafe",
  "Bar / Lounge",
  "Pub",
  "Snooker / Pool Club",
  "Gaming Zone",
  "Sports / Turf",
  "Salon / Spa",
  "Other",
] as const;

type NavItem = {
  label: string;
  icon: IconName;
  href: string;
  exact?: boolean;
};

/** Main sidebar list. */
export const venueNavItems: readonly NavItem[] = [
  { label: "Overview", icon: "home", href: venueRoutes.overview, exact: true },
  { label: "Verify reward code", icon: "shield", href: venueRoutes.verify },
  { label: "Counter & QR", icon: "qr", href: venueRoutes.counter },
  {
    label: "Visits & customers",
    icon: "users",
    href: venueRoutes.visits,
    // The Notch Card lives under /visits and has its own entry.
    exact: true,
  },
  { label: "Rewards", icon: "gift", href: venueRoutes.rewards },
  { label: "Revenue", icon: "chart", href: venueRoutes.revenue },
  { label: "Notch Card", icon: "image", href: venueRoutes.notchCard },
  { label: "City map & ranking", icon: "pin", href: venueRoutes.discover },
  { label: "Complaints", icon: "flag", href: venueRoutes.complaints },
  { label: "Team & access", icon: "key", href: venueRoutes.team },
  { label: "Plan & billing", icon: "card", href: venueRoutes.billing },
];

/**
 * The venue's own pages. The sidebar reaches them from the venue card at the
 * bottom (profile) and its settings button; phones list them under More.
 */
export const venueMenuItems: readonly NavItem[] = [
  { label: "Venue profile", icon: "store", href: venueRoutes.profile },
  { label: "Edit venue page", icon: "edit", href: venueRoutes.content },
  { label: "Settings & help", icon: "settings", href: venueRoutes.settings },
];

/** The tab bar on phones. */
export const venueTabs: readonly NavItem[] = [
  { label: "Today", icon: "home", href: venueRoutes.overview },
  { label: "Verify", icon: "shield", href: venueRoutes.verify },
  { label: "Rewards", icon: "gift", href: venueRoutes.rewards },
  { label: "More", icon: "menu", href: venueRoutes.more },
];

export const pageTitles = {
  overview: "Overview",
  verify: "Verify reward code",
  visits: "Visits & customers",
  rewards: "Rewards",
  revenue: "Revenue",
  notchCard: "Notch Card",
  foundingVenue: "Founding Venue",
  complaints: "Complaints",
  billing: "Plan & billing",
  more: "More",
  discover: "City map & ranking",
  counter: "Counter & QR",
  profile: "Venue Profile",
  content: "Content & Venue Page",
  team: "Team & Access",
  settings: "Settings & Help",
} as const;

export type VenuePageKey = keyof typeof pageTitles;

/** Every dashboard page is private. */
export const venuePageMetadata = (page: VenuePageKey): Metadata => ({
  title: pageTitles[page],
  robots: { index: false, follow: false },
});

/** "café" -> "cafés": how the founding offer names a kind of place. */
const PLURALS: Record<string, string> = {
  café: "cafés",
  "turf or gym": "turfs, box grounds and gyms",
  place: "places",
};
const placesOf = (niche: string) => PLURALS[niche] ?? `${niche}s`;

export const content = {
  common: {
    example: "Example",
    close: "Close",
    cancel: "Cancel",
    open: "Open",
    retry: "Retry",
    loading: "Loading",
    optional: "Optional",
    errorTitle: "Couldn't load your numbers.",
    errorBody:
      "Your visits are safe. This is a connection problem on our side or yours.",
    actionFailed: "That didn't go through. Please try again.",
    noAccess:
      "You don't have access to this page. Contact Notchs support if you need it.",
    refused: "Your login can't do this. Contact Notchs support if you need it.",
    exampleTitle: "Example data",
    exampleBody:
      "This page isn't connected to real numbers yet, so test links show an example. Places on the live site see “Opens soon” here.",
    never: "—",
    notLiveBadge: "Opens soon",
    notLiveTitle: "This page isn't switched on yet.",
    notLiveBody:
      "We're connecting it to your real numbers. Overview, Visits & customers and Counter & QR already show them.",
    copied: "Copied.",
    copyFailed: "Couldn't copy. Please copy it by hand.",
    chartEmpty: "No data for this period yet.",
    exportDone: "Your CSV is downloading.",
    starsLabel: (value: number) => `${value} out of 5`,
    pager: {
      range: (from: number, to: number, total: number) =>
        `${from}–${to} of ${total}`,
      none: "0 results",
      previous: "Previous page",
      next: "Next page",
    },
  },
  shell: {
    navigationLabel: "Venue navigation",
    mainNavigation: "Main",
    backToMore: "Back to More",
    badges: {
      waiting: (count: number) => String(count),
      waitingLabel: (count: number) => `${count} waiting`,
      fresh: "New",
      days: (days: number) => `${days} days`,
      off: "Off",
    },
    trial: {
      left: (days: number) => `Free trial · ${days} days left`,
      ends: (date: string) => `(ends ${date}). So far Notchs brought you`,
      visits: (visits: string) => `${visits} verified visits`,
      about: ", about",
      inSales: "in sales.",
      choose: "Choose a plan",
      choice: (date: string) => `Choose what happens after ${date}`,
    },
    off: {
      badge: "Notchs is off",
      title: "These numbers are hidden while Notchs is off.",
      body: "Nothing is deleted. Your history is kept for 12 months and comes back the moment you restart.",
      restart: "Restart Notchs",
    },
    logOut: "Log out",
    venueProfile: (venue: string) => `${venue} · venue profile`,
    settings: "Settings & help",
    notifications: "Notifications",
    markAllRead: "Mark all read",
    notificationsLabel: (unread: number) => `Notifications, ${unread} unread`,
    rangeLabel: (range: string) => `Date range: ${range}`,
    noComparison: "no comparison",
    compare: "Compare to previous",
    customRange: "Custom range · after pilot",
    previewLabel: (state: string) => `Example data, showing state: ${state}`,
    previewTitle: "Preview state",
  },
  segments: {
    New: "ink",
    Returning: "soft",
    Regular: "line",
    "At risk": "warn",
  } satisfies Record<CustomerSegment, "ink" | "soft" | "line" | "warn">,
  visitKindTones: {
    New: "volt",
    Repeat: "soft",
    Verified: "soft",
    "Reward claimed": "line",
    "Reward given": "ink",
    "Not counted": "warn",
  } satisfies Record<VisitKind, "ink" | "soft" | "line" | "warn" | "volt">,
  overview: {
    /** By the hour in India when the numbers were read. */
    greeting: (name: string, hour: number) =>
      `${hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"}, ${name}.`,
    verify: "Verify reward code",
    today: {
      label: "Today",
      title: "Today so far",
      notches: "notches",
      rewards: "Rewards given",
      fresh: "New customers",
      waiting: "1 code waiting at the counter",
      waitingNote: (guest: string, item: string, left: string) =>
        `${guest} · ${item} · expires in ${left}`,
      noneWaiting: "No codes waiting",
      noneWaitingNote: "A customer's code shows here when they tap Claim.",
      verify: "Verify",
    },
    metrics: {
      visits: "Verified visits",
      customers: "Customers",
      customersFoot: (fresh: string, back: string) =>
        `${fresh} new · ${back} came back`,
      returning: "Returning rate",
      returningFoot: "have visited here before",
      standing: "City standing",
      top: (percent: number) => `Top ${percent}%`,
      standingFoot: (rank: number, of: number, city: string, kind: string) =>
        `#${rank} of ${of} ${city} ${kind}`,
      notRanked: "Not ranked yet",
      notRankedFoot: "Ranks start after a full month of visits",
      rewards: "Rewards given",
      rewardsFoot: (points: string) => `${points} points spent`,
      sales: "Est. sales from Notchs",
      salesFoot: (visits: string, bill: string) =>
        `${visits} visits × ${bill} avg bill`,
    },
    chartTitle: (period: string) => `Verified visits by day · ${period}`,
    chartNote: "Real counts. One notch per customer a day.",
    chartLabel: "New and repeat visits by day",
    newLabel: "New",
    repeatLabel: "Repeat",
    busiest: (when: string) => `Busiest: ${when}.`,
    firstTimers: (percent: number) =>
      `${percent}% of visits were first-timers.`,
    attentionTitle: "Needs your attention",
    attention: {
      pendingReward: { tone: "ink", href: venueRoutes.rewards },
      complaint: { tone: "warn", href: venueRoutes.complaints },
      closeToReward: { tone: "soft", href: venueRoutes.visits },
      notchCard: { tone: "volt", href: venueRoutes.notchCard },
    } satisfies Record<
      AttentionKind,
      { tone: "ink" | "warn" | "soft" | "volt"; href: string }
    >,
    latest: "Latest notches",
    history: "Full history",
    visitNumber: (visit: number) => `Visit #${visit}`,
    points: (points: string) => `${points} pts`,
    blocked: "not counted",
    card: {
      overline: (month: string) => `Notch Card · ${month}`,
      line: (percent: number, city: string, kind: string) =>
        `visits · Top ${percent}% of ${city} ${kind}`,
      body: "Post it to show regulars you're on Notchs.",
      cta: "Open and share",
    },
    counterOffTitle: "Counter phone is off.",
    counterOffBody: (time: string) =>
      `No heartbeat since ${time}. Guests can't notch until it's back. Check it's plugged in and the Notchs screen is open.`,
    troubleshoot: "Troubleshoot",
    off: {
      bar: "Notchs is off.",
      mapLabel: "Map tile preview",
      barBody: 'Your pin shows as "Not on Notchs right now".',
      barAsks: (count: number) => `${count} customers`,
      barEnd: "asked you to come back this month.",
      restart: "Restart Notchs",
      since: (date: string) => `Inactive since ${date}`,
      title: (venue: string) => `Notchs is off at ${venue}.`,
      body: (date: string) =>
        `Customers can't notch here and your numbers are hidden. Your history is kept safe, not deleted, for 12 months and comes back the moment you restart. Your pin stays greyed on the map until ${date}, then it's removed.`,
      missing: "What you're missing right now",
      asks: "Customers who asked you to come back",
      asksFoot: 'tapped "Ask them to restart" this month',
      frozen: "Regulars with frozen points",
      frozenFoot: (points: string) => `${points} points, waiting for you`,
      unlocked: "Rewards unlocked, not given",
      unlockedFoot: "customers reached a reward after you stopped",
      hiddenTitle: "Hidden while you're off",
      hiddenBody:
        "Visits, customers, revenue, rewards, Notch Cards and city rank. Complaints and Plan & billing still work.",
      seen: "What customers see on the map",
      tileBadge: "Not on Notchs right now",
      tileBody: (guests: string) =>
        `You can't notch here at the moment. ${guests} people have points waiting here.`,
      tileAsk: "Ask them to restart",
      tileNote:
        "Each tap counts once per customer per month and shows up here.",
    },
    firstDays: {
      overline: (venue: string) => `${venue} · First days`,
      title: "Your first guests are on their way.",
      body: "Charts open after 10 verified visits, so the numbers mean something. So far:",
      of: (target: number) => `of ${target}`,
      counterQuestion: "Is your counter phone on?",
      counterOn: "On · showing your QR",
      counterOff: "Not checked in",
      lastHeartbeat: (time: string) => `Last heartbeat ${time}`,
      staffTitle: "Tell staff one line:",
      staffLine: '"Scan the screen before you leave."',
      steps: {
        approved: { label: "Venue approved" },
        paired: { label: "Counter phone paired" },
        liveTest: { label: "Live test passed" },
        signs: {
          label: "Signs placed at counter and tables",
          cta: "Get signs",
          href: venueRoutes.counterSigns,
        },
        venuePage: {
          label: "Venue page: logo, photos, hours",
          cta: "Finish page",
          href: venueRoutes.content,
        },
        staff: { label: "Staff know the line" },
      } as Record<SetupStepKey, { label: string; cta?: string; href?: string }>,
    },
  },
  /** Analytics → Retention. */
  cohorts: {
    title: "Monthly cohorts",
    tip: "Guests grouped by the month of their first verified visit. Each cell: share of that group with a verified visit in a later month.",
    columns: ["First visit", "Guests", "Month 0", "Month 1", "Month 2"],
    note: '"—" means the month hasn\'t happened yet.',
  },
  visits: {
    exportCsv: "Export CSV",
    metrics: {
      verified: {
        label: "Verified visits",
        tip: "Visits confirmed by a valid rotating counter code. One per customer a day.",
      },
      attempts: {
        label: "Visit attempts",
        foot: "WhatsApp messages with a code",
      },
      customers: { label: "Customers", foot: "different people" },
      fresh: {
        label: "New",
        foot: (percent: number) => `first visit ever · ${percent}%`,
      },
      repeat: {
        label: "Repeat visits",
        foot: (people: number) => `from ${people} returning people`,
      },
      perCustomer: { label: "Visits per customer", foot: "average this month" },
      notCounted: {
        label: "Not counted",
        foot: "already notched today or old code",
        tip: "The customer had already notched, or sent a code that had expired.",
      },
    },
    trendTitle: "Trend · visits per week",
    hoursTitle: "When they come",
    hoursLabel: "Visits by hour, 9 AM to 10 PM",
    hoursAxis: ["9 AM", "3 PM", "10 PM"],
    hour: (hour: number) => `${hour}:00`,
    historyTitle: "Notch history",
    search: "Search customer ID",
    filterLabel: "Filter",
    groups: {
      all: "All",
      verified: "Verified",
      fresh: "New",
      repeat: "Repeat",
      rewards: "Rewards",
      notCounted: "Not counted",
    },
    empty: "Nothing matches. Clear the search or pick All.",
    columns: {
      when: "Date & time",
      customer: "Customer",
      visit: "Visit here",
      kind: "What happened",
      points: "Points",
      balance: "Balance here",
      note: "Note",
    },
    none: "—",
    visitNumber: (visit: number) => `#${visit}`,
    privacy:
      "Customers show as an ID, never a name or phone number. The same person has a different ID at another venue.",
    noNotch: "—",
    drawer: {
      label: (reference: string) => `Visit ${reference}`,
      title: "Visit",
      counted: (guest: string) => `Counted as a verified visit for ${guest}.`,
      rewardClaimed: "The customer has claimed this and is at the counter.",
      rewardGiven: "Given at the counter. The points are spent.",
      inReview:
        "Counted, and flagged because the same code came from two numbers within 10 seconds. The Notchs team checks it.",
      notCounted: (detail: string) => `Not counted. ${detail}.`,
      notch: "Notch",
      received: "Received",
      receivedValue: (day: string, time: string) => `${day}, ${time} IST`,
      guest: "Guest",
      code: "Code sent",
      window: "Code window",
      counter: "Counter",
      reference: "Reference",
      note: "Verified by the Notchs server from the code and the WhatsApp message. The dashboard never decides.",
      copy: "Copy reference",
      report: "Report a problem",
      reported: "Sent to the Notchs team. We reply by email within a day.",
    },
    card: {
      schedule: "A new card every 1st of the month",
      previewLabel: "Card preview",
      verified: "verified visits",
      customers: "customers",
      firstTimers: "first-timers",
      rewards: "rewards given",
      top: (percent: number) => `Top ${percent}%`,
      rank: (rank: number, of: number, city: string, kind: string) =>
        `of ${city} ${kind} · #${rank} of ${of}`,
      site: "notchs.com",
      ready: (date: string) => `Ready · ${date}`,
      title: (month: string) => `Your ${month} card is in.`,
      body: "Every number is a verified visit at your counter. Tag @notchs.app and we reshare Founding Venues.",
      sizeLabel: "Card size",
      sizes: [
        { value: "post", label: "Post 4:5" },
        { value: "story", label: "Story 9:16" },
      ],
      sizeNotes: {
        post: "Post · 1080 × 1350 PNG",
        story: "Story · 1080 × 1920 PNG",
      },
      share: "Share to Instagram",
      shareFallback: "Saved. Open Instagram and post the picture.",
      download: "Download PNG",
      downloaded: "Your PNG is downloading.",
      whatsapp: "Send on WhatsApp",
      copyCaption: "Copy caption",
      shareTitle: (venue: string, month: string) => `${venue}'s ${month}`,
      caption: (venue: string, month: string, visits: number) =>
        `${venue} had ${visits} verified visits in ${month}, on Notchs.`,
      showOnCard: "Show on the card",
      showStanding: "City percentile and rank",
      showRewards: "Rewards given",
      alwaysOn:
        "Visits and customers are always on. They're what makes the card real.",
      howTitle: "How your percentile is worked out",
      howBody: (
        city: string,
        kind: string,
        rank: number,
        of: number,
        percent: number,
      ) =>
        `We rank every ${city} venue in your category by unique customers with a verified visit that month. You were #${rank} of ${of} ${kind}, so you beat ${100 - percent}% of them: Top ${percent}%. Other venues' numbers are never shown.`,
      past: "Other cards",
      openCard: (month: string) => `Open the ${month} card`,
      pastLine: (visits: number, percent: number, rank: number, of: number) =>
        `${visits} visits · Top ${percent}% · #${rank} of ${of}`,
      notReadyTitle: (date: string) => `Your first card arrives ${date}.`,
      notReadyBody:
        "Cards use real numbers only, so they need a full month with at least 10 verified visits. We email you when it's ready.",
    },
    founding: {
      link: "Your Founding Venue badge",
      badge: "Founding Venue",
      of: (total: number) => `of ${total}`,
      joined: (area: string, date: string) => `${area} · Joined ${date}`,
      verified: "Verified venue",
      title: "You helped start Notchs in Ahmedabad.",
      body: "Founding Venues keep the badge for good and get a printed kit. Numbered by approval order, never reused.",
    },
  },
  /** The Analytics section at the bottom of Overview. */
  analytics: {
    title: "Analytics",
    tabs: [
      { value: "visits", label: "Visit times" },
      { value: "retention", label: "Retention" },
      { value: "discovery", label: "Discovery" },
    ],
    tabsLabel: "Analytics sections",
    perDay: "Per day",
    average: "average",
    busiestDay: "Busiest day",
    avgVisits: (count: number) => `avg ${count} visits`,
    busiestHour: "Busiest hour",
    whenTitle: "When guests come",
    whenNote: "avg verified visits · last 8 weeks · IST",
    whenLabel:
      "Average verified visits by weekday and hour. Busiest Saturday 7 to 9 PM.",
    heatmapHint: "Hover a square for the average.",
    heatmapReadout: (day: string, hour: number, visits: number) =>
      `${day} ${hour}:00 · avg ${visits} visits`,
    returningWeekly: "Returning rate, weekly",
    returningSeries: "Returning",
    retention: {
      seven: {
        label: "Back within 7 days",
        tip: "Share of first-time guests with a 2nd verified visit within 7 days.",
      },
      thirty: {
        label: "Back within 30 days",
        tip: "Same, within 30 days. Only guests whose first visit was 30+ days ago.",
      },
      gap: {
        label: "Median gap",
        unit: "days",
        tip: "Median days between consecutive verified visits for returning guests.",
      },
    },
    discoveryMetrics: {
      seen: {
        label: "Seen in Discover",
        tip: "Times your venue card was on screen in the Discover feed, map or search results.",
      },
      views: {
        label: "Profile views",
        tip: "Opens of your public venue page.",
      },
      directions: {
        label: "Directions taps",
        tip: 'Taps on "Directions" from your venue page.',
      },
      saves: {
        label: "Saves",
        tip: "Guests who saved your venue to their passport list.",
      },
    },
    viewsByDay: "Profile views by day",
    viewsSeries: "Views",
    viewsNotVisitsTitle: "Views aren't visits.",
    viewsNotVisitsBody:
      "We don't claim a profile view caused a visit. Linking them needs guest consent and a defined attribution window. Not in the pilot.",
  },
  discover: {
    tabs: [
      { value: "map", label: "Map" },
      { value: "ranking", label: "Ranking" },
    ],
    tabsLabel: "City map sections",
    search: "Search a place or area",
    allCategories: "All",
    categoriesLabel: "Category",
    /** One place of each kind, for the list and the map card. */
    categoryNames: {
      Cafe: "Café",
      Restaurant: "Restaurant",
      Bar: "Bar",
      "Turf / Gym": "Turf / Gym",
    },
    sortLabel: "Sort by",
    sortOptions: [
      { value: "rank", label: "City rank" },
      { value: "distance", label: "Nearest" },
      { value: "name", label: "Name" },
    ],
    listLabel: "Places on the map",
    listHead: (count: number, filteredOut: number) =>
      `${count} place${count === 1 ? "" : "s"} on the map · Tap one to see it${
        filteredOut ? ` · ${filteredOut} filtered out` : ""
      }`,
    you: " · you",
    ranked: "Ranked",
    km: (km: number) => `${km} km`,
    fromYou: (km: number) => `${km} km from you`,
    yourVenue: "Your venue",
    cityName: "Ahmedabad",
    rankIn: (rank: number, label: string) => `#${rank} in ${label}`,
    pinYours: (name: string) => `${name}, your venue`,
    clusterLabel: (count: number) => `${count} places here, zoom in`,
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    centre: "Centre on my venue",
    closePreview: "Close",
    editPage: "Edit your page",
    pinNoteOther:
      "Public info only. Other places' visit numbers are never shown.",
    mapAttribution: "Example positions",
    mapLabel: "Map of places in Ahmedabad",
    mapLoading: "Loading map…",
    noMatchTitle: "No places match.",
    clearSearch: "Clear search",
    mapErrorTitle: "The map didn't load.",
    mapErrorBody: "Check your connection and try again.",
    rankingCategories: [
      { value: "Cafe", label: "Cafés" },
      { value: "Restaurant", label: "Restaurants" },
      { value: "Bar", label: "Bars" },
      { value: "Turf / Gym", label: "Turfs & gyms" },
    ],
    rankingCategoriesLabel: "Ranking category",
    notRanked: "Not enough data yet",
    notRankedTitle: (label: string) => `${label} aren't ranked yet.`,
    notRankedBody: (minimum: number, label: string, count: number) =>
      `A ranking starts once at least ${minimum} ${label} in Ahmedabad have a full month of verified visits. ${count} so far.`,
    yourRank: (label: string, period: string) =>
      `Your rank in ${label} · Ahmedabad · ${period}`,
    ofCount: (count: number) => ` of ${count}`,
    rankMove: (move: number) =>
      move > 0
        ? `▲ ${move} since last month`
        : move < 0
          ? `▼ ${-move} since last month`
          : "Same as last month",
    rankingListLabel: (label: string) => `${label} ranking`,
    rankingBasis:
      "Ranked by unique guests with a verified visit in the month, updated on the 1st. Other places see only ranks, never your numbers.",
  },
  rewards: {
    suggest: "Suggest a new reward",
    rulesTitle: "How your customers earn",
    perVisit: "points per verified visit",
    perDay: (visits: number) => String(visits),
    perDayNote: (visits: number) =>
      `counted ${visits === 1 ? "visit" : "visits"} per customer a day here`,
    free: "₹0",
    freeNote: (venue: string) =>
      `to Notchs · points work only at ${venue} · city rank never drops`,
    metrics: {
      live: { label: "Live rewards", foot: "switched on right now" },
      given: {
        label: (month: string) => `Given in ${month}`,
        foot: (points: string) => `${points} points spent`,
      },
      earned: {
        label: (month: string) => `Points earned in ${month}`,
        foot: (visits: string, points: number) =>
          `${visits} visits × ${points}`,
      },
      held: {
        label: "Points customers hold",
        foot: "unspent, at your venue only",
      },
      close: { label: "Close to a reward", foot: "10 points or less away" },
    },
    listLabel: "Your rewards",
    status: {
      on: "Live · on",
      paused: "Paused",
      pending: "Waiting for approval",
      rejected: "Not approved",
    },
    line: (points: number, visits: number) =>
      `${points} points · ${visits} visits`,
    cost: (cost: string) => `your cost ${cost}`,
    sent: (when: string) => `sent ${when}`,
    switched: (on: boolean, when: string) =>
      `${on ? "switched on" : "paused"} ${when}`,
    limit: (count: number) => `up to ${count} a day`,
    switchLabel: (name: string) => `${name} available to customers`,
    given: (month: string) => `given in ${month}`,
    costEach: "your cost each",
    claimable: "Customers can claim it now",
    hidden: "Hidden from customers until you switch it on",
    progressLabel: "Approval progress",
    progress: (when: string) => [
      `Sent ${when}`,
      "Notchs team reviewing · usually within 48 hours",
      "Live, and you can switch it on",
    ],
    team: "Notchs team:",
    editAgain: "Edit and send again",
    form: {
      title: "Suggest a new reward",
      titleAgain: "Edit and send again",
      intro: "It goes live only after the Notchs team approves it.",
      name: "Free item",
      namePlaceholder: "e.g. Free Masala Bun",
      nameError: "Name the item customers will get.",
      points: "Points needed",
      pointsOption: (points: number, visits: number) =>
        `${points} · ${visits} visits`,
      pointsOptions: [30, 50, 80, 100, 150],
      cost: "Your cost",
      costPlaceholder: "40",
      limit: "Daily limit",
      limitHint: "Stops claims once reached.",
      limitPlaceholder: "No limit",
      note: "Note for the Notchs team",
      notePlaceholder: "e.g. only before 6 PM",
      send: "Send for approval",
      sent: "Sent. It's at the top of your list, waiting for approval.",
    },
    approvedTitle: "What gets approved",
    approved: [
      "A real item from your menu, worth ₹30 or more",
      "Needs 30 points or more (3+ visits)",
      'No water, sauces, or "10% off" deals',
      "Switch it off any time it runs out. Nothing is deleted.",
    ],
    unavailableBadge: "Coming after the pilot",
    unavailableTitle: "Rewards aren't switched on for your venue yet.",
    unavailableBody:
      "We're starting with visits and the Notch Card. Want early access to rewards? We'll set it up with you.",
    earlyAccess: "Ask for early access",
    earlyAccessDone: "Noted. The Notchs team will call you about rewards.",
    accessRequested: (when: string) =>
      `You asked ${when}. The Notchs team will call you to set it up.`,
    sentAgain:
      "Sent again. It's at the top of your list, waiting for approval.",
  },
  verify: {
    counterMode: "Counter mode",
    title: "Enter the customer's code",
    intro:
      "They see a 4-digit code on their Notchs profile after tapping Claim. It works for 10 minutes.",
    label: "4-digit code",
    check: "Check code",
    checkShort: "Check",
    deleteDigit: "Delete digit",
    entered: (code: string) => `Code entered: ${code || "none"}`,
    example: (codes: readonly string[]) =>
      `Example codes to try: ${codes[0]} (valid), ${codes[1]} (expired) or any other number.`,
    short: "Enter all 4 digits.",
    unknownTitle: (code: string, venue: string) =>
      `No active code ${code} at ${venue}.`,
    unknownBody:
      "Ask the customer to read the code again from their profile. Codes only work at the venue they were claimed for. Don't hand over the item.",
    expiredTitle: (code: string, time: string) =>
      `Code ${code} expired at ${time}.`,
    expiredBody: (points: number) =>
      `The customer's ${points} points went back to their balance automatically. They can tap Claim again for a fresh code.`,
    valid: "Valid code",
    customerLine: (visit: number, since: string) =>
      `Visit #${visit} here · customer since ${since}`,
    give: "Give this item",
    pointsLocked: "Points locked",
    points: (points: number) => `${points} pts`,
    balance: (before: number, after: number) =>
      `Balance here ${before} → ${after}`,
    expiresIn: "Code expires in",
    cityRank: "City rank",
    notAffected: "Not affected",
    onlyVenue: "Only venue points are spent",
    confirm: "Confirm and give reward",
    reject: "Reject",
    rejectTitle: "Why are you rejecting it?",
    reasons: {
      stock: "Out of stock",
      person: "Different person",
      changed_mind: "Customer changed their mind",
      other: "Other",
    } satisfies Record<RejectReason, string>,
    rejectNote: (points: number) =>
      `The ${points} points go straight back to the customer. Notchs sees the reason.`,
    rejectConfirm: "Reject and return points",
    back: "Back",
    givenTitle: (item: string) =>
      `Hand over the ${item.replace(/^Free /, "")}.`,
    givenBody: (id: string, points: number) =>
      `Redemption ${id} is done. ${points} points were taken from their balance here; their city rank is unchanged.`,
    rejectedTitle: (reason: string) => `Rejected: ${reason.toLowerCase()}.`,
    rejectedBody: (points: number) =>
      `${points} points are back in the customer's balance. If the item is out of stock, pause the reward so nobody else claims it.`,
    pause: "Pause a reward",
    next: "Verify next code",
    todayTitle: "Today's redemptions",
    todayEmpty: "No rewards claimed yet today.",
    all: "All redemptions",
    statuses: {
      waiting: { label: "Waiting", tone: "volt" },
      given: { label: "Given", tone: "ink" },
      rejected: { label: "Rejected", tone: "warn" },
      expired: { label: "Expired", tone: "warn" },
      cancelled: { label: "Cancelled", tone: "warn" },
    } satisfies Record<
      RedemptionStatus,
      { label: string; tone: "volt" | "ink" | "warn" }
    >,
    notes: {
      waiting: () => "Waiting for you to enter the code",
      given: (points: number) => `Given · ${points} pts deducted`,
      rejected: () => "Points returned",
      expired: () => "Not entered in 10 min · points returned",
      cancelled: () => "Cancelled: the visit was removed · points returned",
    } satisfies Record<RedemptionStatus, (points: number) => string>,
    howTitle: "How a reward is claimed",
    how: [
      "The customer reaches enough points here. Their Notchs profile shows the reward is ready.",
      "They tap Claim on their profile. Notchs locks the points and shows a 4-digit code for 10 minutes.",
      "You enter the code here, check the item, then confirm or reject.",
      "Reject, or no action in 10 minutes, and the points go back automatically.",
    ],
  },
  revenue: {
    download: "Download report",
    averageBill: "Your average bill per customer",
    averageHint:
      "Notchs counts real visits, not bills. We multiply each verified visit by this number. Change it any time.",
    total: (month: string) => `Your total sales in ${month}`,
    totalAside: "Optional, only you see it",
    totalHint:
      "From your billing app or register. Lets us show how much of your business came through Notchs.",
    needBill: "Add your average bill above to see the estimates.",
    metrics: {
      sales: "Est. sales from Notchs customers",
      salesFoot: (visits: string, bill: string) => `${visits} visits × ${bill}`,
      fresh: "From new customers",
      freshFoot: (visits: string) => `${visits} first visits`,
      repeat: "From repeat visits",
      repeatFoot: (visits: string, percent: number) =>
        `${visits} visits · ${percent}% of the total`,
      cost: "Cost of rewards given",
      costFoot: (count: number) => `${count} free items at your cost`,
      perRupee: "Sales per ₹1 of rewards",
      perRupeeFoot: "estimated",
      share: "Notchs share of your sales",
      shareFoot: (total: string) => `of ${total} you entered`,
      shareEmpty: "enter your total sales above",
    },
    none: "—",
    weekly: "Est. sales from Notchs, per week",
    newLabel: "New customers",
    repeatLabel: "Repeat",
    valueTitle: "Customer value",
    perCustomer: "Average spend per Notchs customer",
    perCustomerFoot: (sales: string, customers: string) =>
      `${sales} ÷ ${customers} customers`,
    cameFrom: "Where it came from",
    fromNew: (percent: number) => `New ${percent}%`,
    fromRepeat: (percent: number) => `Repeat ${percent}%`,
    plan: "Your plan",
    trial: (date: string) => `Free trial · ends ${date}`,
    trialBody:
      "Nothing is charged until then. After that: Pro, Pay per customer or Pause.",
    choose: "Choose a plan",
    rewardsTitle: "Rewards: what they cost, what they bring",
    columns: {
      reward: "Reward",
      given: "Given",
      cost: "Your cost",
      visits: "Avg visits before claiming",
      sales: "Est. sales from those customers",
    },
    points: (points: number) => `${points} pts`,
    rewardsNote:
      "Customers who claimed a reward had already paid for several visits here. Estimates use your average bill.",
  },
  complaints: {
    replyTime: "The Notchs team usually replies within 24 hours",
    formTitle: "Report a problem",
    formIntro:
      "Goes straight to the Notchs team for review. You'll see their reply here and on email.",
    typeTitle: "What happened?",
    types: [
      "Customer behaviour",
      "Wrong or fake notch",
      "Reward or code",
      "Counter phone or QR",
      "Plan or billing",
      "Something else",
    ],
    typeError: "Pick the type of problem.",
    linkedTo: "Linked to",
    nothing: "Nothing specific",
    when: "When",
    text: "Tell us more",
    textLimit: 500,
    textPlaceholder: "What happened, who was involved, what you need from us.",
    textError: "Add a few words so the team can act on it.",
    addPhoto: "Add photo or screenshot",
    photoLimit: 3,
    photoHint: "Optional · up to 3",
    removePhoto: (name: string) => `Remove ${name}`,
    urgent: "It's stopping customers from notching right now",
    urgentTag: "urgent",
    submit: "Submit for review",
    submitted: "Sent to the Notchs team. Their reply shows up here.",
    listTitle: "Your complaints",
    empty: "Nothing reported yet.",
    progressLabel: "Progress",
    steps: ["Submitted", "In review", "Resolved"] as ComplaintStatus[],
    tones: {
      Submitted: "line",
      "In review": "ink",
      Resolved: "volt",
    } satisfies Record<ComplaintStatus, "line" | "ink" | "volt">,
    reply: (when: string) => `Notchs team · ${when}`,
  },
  more: {
    pages: "All pages",
    venue: "Your venue",
  },
  counter: {
    tabs: { status: "Status", signs: "Signs & print kit" },
    offlineTitle: (name: string) => `${name} is offline.`,
    offlineBody: (minutes: number, time: string) =>
      `No heartbeat since ${time} (${minutes} min). Codes shown offline still work for 60 s, then guests see "expired".`,
    checkAgain: "Check again",
    checked: "Checked. Status is up to date.",
    rename: "Rename",
    nameLabel: "Counter name",
    save: "Save",
    renamed: "Renamed.",
    defaultName: "Till phone",
    online: "Online",
    offline: "Offline",
    details: {
      heartbeat: "Last heartbeat",
      heartbeatValue: (time: string, minutes: number) =>
        `${time} · ${minutes} min ago`,
      lastVisit: "Last verified visit",
      battery: "Battery",
      batteryValue: (percent: number, charging: boolean) =>
        `${percent}%${charging ? " · charging" : ""}`,
      screen: "Screen",
      screenOn: "Showing codes",
      screenUnknown: "Unknown",
      paired: "Paired",
      browser: "Browser",
      none: "—",
    },
    pairNew: "Pair a new phone",
    removePhone: "Remove phone",
    checklistTitle: "Setup checklist",
    checklist: {
      paired: "Phone paired",
      liveTest: "Live test passed",
      plugged: "Plugged in, brightness up",
      standee: "Standee next to the phone",
      tents: "Table tents placed",
    } satisfies Record<CounterChecklistKey, string>,
    getSigns: "Get signs",
    troubleshootingTitle: "Troubleshooting",
    troubleshooting: [
      {
        q: "It says Offline",
        a: "Check Wi-Fi or mobile data on the phone. Open notchs.com/counter again. It reconnects by itself within a minute.",
      },
      {
        q: "Battery keeps dying",
        a: "Keep it plugged in. The screen stays awake while the counter page is open, which uses power.",
      },
      {
        q: "Guests say the code expired",
        a: "Usually a photo of the screen, or the phone's clock is wrong. Set the time to automatic.",
      },
      {
        q: "Screen goes to sleep",
        a: "Open the counter page in Chrome or Safari, not inside another app. Turn off battery saver.",
      },
      {
        q: "Changing phones",
        a: 'Use "Pair a new phone". The old one stops by itself.',
      },
    ],
    stuck: "Still stuck? WhatsApp the Notchs team from Settings & Help.",
    guestsSee: "What guests see now",
    screenCaption: (seconds: number) =>
      `Example QR · rotates every ${seconds} s`,
    signsLink: "Signs & print kit",
    screen: {
      scan: "Scan to Notch",
      offline: "Offline. Codes still work.",
      newCode: (seconds: number) => `New code in ${seconds} s`,
      today: "notched here today",
      qrLabel: "Example QR code",
    },
    noneTitle: "No counter phone paired.",
    noneBody:
      "Guests can't notch until a phone at the till shows your rotating code. Takes about 2 minutes with any spare phone.",
    pairCta: "Pair a counter phone",
    pairTitle: "Pair a new phone?",
    pairBody:
      "Scan this with the phone that will stay at the counter, or send it the link. Once it pairs, any phone paired before stops showing codes.",
    pairExpires: "Expires",
    pairExpiresValue: (time: string) => `${time} (10 minutes)`,
    pairLoading: "Making a pairing link…",
    pairFailed: "Couldn't make a pairing link. Please try again.",
    pairUses: "Uses",
    pairUsesValue: "Once",
    pairNote: "Example QR, not a real pairing link.",
    copyLink: "Copy link",
    paired: "It's paired",
    pairedDone: "Counter phone paired. It shows codes now.",
    removeTitle: (name: string) => `Remove ${name}?`,
    removeBody:
      "It stops showing codes right away and guests can't notch until you pair another phone. Past visits stay.",
    removed: "Counter phone removed.",
    signsNoticeTitle: "No QR on table signs.",
    signsNoticeBody:
      "A printed QR can't prove a visit. Only the counter screen can.",
    signs: [
      {
        key: "standee",
        name: "Counter standee",
        line: '"Notch it here"',
        size: "A5 · next to the counter phone",
      },
      {
        key: "tent",
        name: "Table tent",
        line: '"Waiting for your coffee? Notch it at the counter."',
        size: "A6 folded · one per table",
      },
      {
        key: "sticker",
        name: "Door sticker",
        line: "Notchs mark for the entrance",
        size: "10 × 10 cm · glass door",
      },
    ],
    signArt: {
      standeeTitle: "Notch it here",
      standeeNote: "Scan the screen before you leave.",
      tentTop: "Waiting for your coffee?",
      tentTitle: "Notch it at the counter.",
      brand: "notchs",
    },
    pdf: "PDF",
    png: "PNG",
    pdfQueued: "We'll email the print-ready PDF to you.",
    pngDone: "Your PNG is downloading.",
    staffLineLead: "Tell staff one line:",
    staffLine: '"Scan the screen before you leave."',
    downloadAll: "Download all",
    allQueued: "We'll email the full print kit to you.",
  },
  venuePage: {
    errors: {
      name: "Add your venue name.",
      category: "Pick what kind of place it is.",
      description: "Keep it under 280 characters.",
      logo: "Upload your logo.",
      cover: "Upload a cover image.",
      phone: "Add a contact number.",
      phoneFormat: "Use digits, spaces, + and brackets (10 to 20).",
      country: "Pick the country.",
      state: "Pick the state.",
      city: "Pick the city.",
      area: "Add the area or locality.",
      address: "Add the full address.",
      pincode: "Add the 6-digit pincode.",
      url: "Start with https://, like https://example.com",
      instagram:
        "Use your Instagram link or handle, like instagram.com/yourvenue",
      email: "Check the email, like hello@yourvenue.com",
      whatsapp: "Use a 10-digit mobile number.",
      closes: "Closing time can't be the same as opening time.",
    },
    leaveTitle: "Leave without publishing?",
    leaveBody:
      "Your edits to the venue page aren't live yet. If you leave now they're lost.",
    keepEditing: "Keep editing",
    discardLeave: "Discard and leave",
    toastReview: "Sent to Notchs review. Everything else is live.",
    toastPublished: "Saved. Your venue page is up to date.",
    form: {
      viewPublic: "View profile",
      steps: [
        { title: "Basic information", note: "Your venue's identity" },
        { title: "Location details", note: "Where guests find you" },
        { title: "Social & business", note: "Links and opening hours" },
      ],
      stepsLabel: "Profile steps",
      stepErrors: (count: number) =>
        `${count} field${count > 1 ? "s" : ""} to fix`,
      back: "Back",
      saveNext: "Save & next",
      save: "Save",
      saving: "Saving…",
      review: "Category changes go to Notchs review first.",
      required: "Required",
      optional: "Optional",
      soon: "Soon",
      soonTitle: "Some fields can't be saved yet.",
      soonBody:
        'Fields marked "Soon" open once Notchs stores them. Everything else saves now.',
      name: "Venue name",
      category: "Venue category",
      categoryLocked:
        "The kind of place sets the daily Notch rules. Ask the Notchs team to change it.",
      chooseCategory: "Choose a category",
      description: "Short description",
      descriptionPlaceholder:
        "What you serve, the vibe, what you're known for.",
      logo: "Venue logo",
      logoHint: "Square, 512 px or more. PNG or JPG.",
      cover: "Cover image",
      coverHint: "Landscape, 1600 × 600 or more. PNG or JPG.",
      upload: "Upload",
      replace: "Replace",
      remove: "Remove",
      noLogo: "No logo yet",
      noCover: "No cover image yet",
      phone: "Contact number",
      phoneHint: "Shown on your page for calls. Not your login.",
      country: "Country",
      state: "State",
      city: "City",
      cityLocked: "City changes go through support.",
      choose: "Choose",
      area: "Area / locality",
      areaPlaceholder: "e.g. Navrangpura",
      address: "Full address",
      addressPlaceholder: "Building, street, landmark",
      pincode: "Pincode",
      mapsUrl: "Google Maps location",
      mapsHint: "Open your place on Google Maps, tap Share and paste the link.",
      instagram: "Instagram URL",
      website: "Website",
      email: "Email",
      emailHint: "For guests to write to you. Not your login.",
      whatsapp: "WhatsApp number",
      opens: "Opening time",
      closes: "Closing time",
      timezone: "IST",
      days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      operatingDays: "Operating days",
      everyDay: "Every day",
      discover: "Show on Discover",
      visible: "Guests can find you on the map and in search.",
      hidden: "Hidden. Guests who notched here still see their past visits.",
    },
    profilePage: {
      edit: "Edit profile",
      founding: (number: number) => `Founding #${number}`,
      visits: "verified visits",
      rank: "rank in city",
      onDiscover: "On Discover",
      offDiscover: "Hidden from Discover",
      about: "About",
      noDescription:
        "No description yet. Add one so guests know what you're about.",
      contact: "Contact",
      location: "Location",
      online: "Online",
      hours: "Opening hours",
      closed: "Closed",
      openMap: "Open in Google Maps",
      notAdded: "Not added",
      addIt: "Add it",
      reviewed: "Changes to the category go to Notchs review first.",
    },
  },
  team: {
    noticeTitle: "One owner today",
    noticeBody:
      "Counter staff never need a login. Roles apply as soon as a teammate accepts.",
    members: (count: number) => `Members · ${count}`,
    invite: "Invite",
    columns: {
      person: "Person",
      role: "Role",
      status: "Status",
      last: "Last active",
      actions: "Actions",
      permission: "Permission",
      owner: "Owner",
      manager: "Manager",
      employee: "Employee",
      support: "Support",
    },
    you: " · you",
    revoke: "Revoke",
    remove: "Remove",
    inviteTitle: "Invite a teammate",
    email: "Email",
    emailError: "Enter a valid email.",
    role: "Role",
    roles: ["Manager", "Employee", "Support"],
    inviteNote:
      "They get an email to set a password. Counter staff don't need an account.",
    sendInvite: "Send invite",
    invited: (email: string) => `Invite sent to ${email}.`,
    removeTitle: (name: string) => `Remove ${name}?`,
    removeInvited: "The invite link stops working.",
    removeActive: (venue: string) =>
      `They're logged out everywhere and lose access to ${venue}.`,
    removed: "Removed.",
    allowed: "Allowed",
    notAllowed: "Not allowed",
    unavailableBadge: "One login per place",
    unavailableTitle: "One login runs your place.",
    unavailableBody:
      "Only one person needs access: the owner, the manager or whoever runs the counter. Change its email or password in Settings. Counter staff never need a login.",
  },
  billing: {
    trial: {
      overline: "Founding venue · free trial",
      left: (days: number) => `${days} days left`,
      dates: (from: string, to: string) => `Started ${from} · ends ${to}`,
      used: (percent: number) => `${percent}% of the free trial used`,
      body: (date: string) =>
        `Everything is free until ${date}, including every customer Notchs brings you. No card needed. Before ${date}, choose what happens after the trial: Pro, Pay per customer or Pause. If you choose nothing, Notchs switches off at your venue. Nothing is charged automatically.`,
      offOverline: "Notchs is off",
      offTitle: "Choose a plan to restart.",
      offBody:
        "Your history, customers' points and rank come back the moment you restart.",
    },
    soFar: {
      overline: (date: string) => `What Notchs got you since ${date}`,
      title: "This is what you keep by staying.",
      visits: "Verified visits",
      customers: "Customers",
      customersFoot: (count: number) => `${count} came back at least once`,
      sales: "Est. sales",
      salesFoot: (visits: string, bill: string) =>
        `${visits} × ${bill} avg bill`,
      holding: "Regulars holding points",
      holdingFoot: (points: string) => `${points} points, only spendable here`,
      standing: "City standing",
      top: (percent: number) => `Top ${percent}%`,
      standingFoot: (rank: number, of: number, kind: string, before: number) =>
        `#${rank} of ${of} ${kind}, up from #${before}`,
      paid: "You paid",
      paidFoot: (cost: string) => `plus ${cost} of free items`,
    },
    plans: {
      pro: {
        name: "Pro",
        badge: "Best for busy venues",
        terms: (date: string) =>
          `a month, starting ${date} · price locked 12 months if you choose before then`,
        features: [
          "Unlimited verified customers",
          "Rewards and counter code checks",
          "Photo tile, Top % badge, city rank",
          "Full history, revenue and Notch Card",
        ],
        choose: "Choose Pro",
        chosen: (date: string) =>
          `Pro chosen. Nothing is charged before ${date}; your founding price is locked for 12 months.`,
      },
      perCustomer: {
        name: "Pay per customer",
        badge: "",
        terms: (date: string) =>
          `per verified new customer, starting ${date} · no monthly fee · free until then`,
        features: [
          "Everything in Pro",
          "Pay only when Notchs brings someone new",
          "Repeat visits are free",
          "Good for quieter venues",
        ],
        choose: "Choose Pay per customer",
        chosen: (date: string) =>
          `Pay per customer chosen. Customers before ${date} stay free; billing starts ${date}.`,
      },
      pause: {
        name: "Pause",
        badge: "",
        terms: () => "up to 60 days, once a year",
        features: [
          "For renovation, festival closure or off-season",
          'Customers see "Back soon" on your pin',
          "Points, rank history and badge kept",
        ],
        choose: "Pause instead",
        chosen: (date: string) =>
          `Pause set from ${date}. Customers will see "Back soon"; everything is kept.`,
      },
    } satisfies Record<
      Exclude<PlanChoice, "stop">,
      {
        name: string;
        badge: string;
        terms: (date: string) => string;
        features: string[];
        choose: string;
        chosen: (date: string) => string;
      }
    >,
    pausePrice: "Free",
    chosen: "Chosen",
    stop: {
      title: "Stop using Notchs",
      body: "Customers can't notch here, your pin turns grey and your numbers are hidden. You can restart any time.",
      cta: "Stop Notchs",
      chosen: (date: string) =>
        `Notchs stops on ${date}. Pick any plan above to keep it.`,
      step: (step: number) => `Stop Notchs · step ${step} of 2`,
      effectsTitle: "Here's what happens if you stop",
      effects: (venue: string, guests: string, points: string) => [
        {
          title: `Customers can't notch at ${venue}.`,
          body: `${guests} regulars hold ${points} points here. Those points freeze. Anyone who already unlocked a reward gets 30 days to use it, and you honour those.`,
        },
        {
          title: 'Your pin turns grey: "Not on Notchs right now".',
          body: 'Customers can tap "Ask them to restart". Your badge, photo tile and city rank come off. After 90 days the pin is removed.',
        },
        {
          title: "Your numbers are hidden.",
          body: "Visits, revenue and Notch Cards are hidden, not deleted, for 12 months. You'll only see how many customers asked you to come back.",
        },
      ],
      keep: "Keep Notchs",
      next: "Continue",
      back: "Back",
      whyTitle: "Why are you stopping?",
      reasons: [
        { key: "price", label: "It costs too much" },
        { key: "few", label: "Not enough customers came" },
        { key: "closing", label: "We're closing for a while" },
        { key: "staff", label: "Too hard for my staff" },
        { key: "other", label: "Something else" },
      ],
      offers: {
        price: {
          title: "Pay only when it works.",
          body: "Pay per customer has no monthly fee, and repeat visits are free.",
          cta: "Switch to Pay per customer",
          plan: "perCustomer",
        },
        few: {
          title: "Let us help first.",
          body: "A free 20-minute review with the Notchs team and a weekend quest featuring your place.",
          cta: "Book the review",
          plan: null,
        },
        closing: {
          title: "Pause instead.",
          body: 'Free for up to 60 days; nothing is lost and your pin says "Back soon".',
          cta: "Pause instead",
          plan: "pause",
        },
        staff: {
          title: "We'll train your counter staff.",
          body: "15 minutes, at your venue or on a call.",
          cta: "Book training",
          plan: null,
        },
      } as Record<
        string,
        { title: string; body: string; cta: string; plan: PlanChoice | null }
      >,
      booked: "Noted. The Notchs team will call you to set it up.",
      note: (date: string) =>
        `Notchs stops when your trial ends on ${date}. You can restart any time.`,
    },
    promisesTitle: "Our promises",
    promises: (date: string) => [
      `No card during the trial, and no charge for anything before ${date}.`,
      "Change or stop your plan here in two taps. No calls needed.",
      "If you stop, your history is hidden, never deleted, for 12 months.",
      "If you stop, customers get 30 days to use rewards they've already unlocked.",
    ],
    currentPlan: "Current plan · Founding Venue",
    currentPlanPlain: "Current plan",
    freeUntil: (date: string) => `Free until ${date}`,
    freeMonths: (months: number) => `Free for your first ${months} months`,
    zero: "₹0",
    chargesApply: (months: number) =>
      `After ${months} months, the subscription charges apply.`,
    foundingYes: (no: number, spots: number, niche: string, percent: number) =>
      `Founding place #${no} of the first ${spots} ${placesOf(niche)}: ${percent}% off your subscription for life.`,
    foundingNo: (spots: number, niche: string) =>
      `The first ${spots} ${placesOf(niche)} were founding places.`,
    firstInvoiceLater: (months: number) =>
      `Nothing to pay until your ${months} free months end. We'll tell you before anything is charged.`,
    visitsCycle: "verified visits this cycle",
    after: "After the free months",
    perOutlet: "/month + GST · per outlet",
    cancelAnyTime: "No contract: you can stop any time.",
    setupAutopay: "Set up UPI AutoPay",
    invoices: "Invoices",
    noInvoices: "No invoices yet.",
    firstInvoice: (date: string) =>
      `Your first one comes on ${date}, with GST details.`,
    plan: "Plan",
    planLine: (price: string) => `${price}/month + GST · 1 outlet`,
    autopayLine: (handle: string, next: string) =>
      `UPI AutoPay · ${handle} · next charge ${next}`,
    changeUpi: "Change UPI",
    cancelPlan: "Cancel plan",
    columns: {
      invoice: "Invoice",
      period: "Period",
      visits: "Verified visits",
      amount: "Amount",
      file: "File",
    },
    pdf: "PDF",
    invoiceQueued: "We'll email this invoice to you.",
    autopayToast: "UPI AutoPay opens here once payments are connected.",
    cancelTitle: "Cancel your plan?",
    cancelBody:
      "Your plan stops at the end of this cycle. Past visits and cards stay.",
    keepPlan: "Keep plan",
    cancelConfirm: "Cancel plan",
    cancelDone: "Your plan stops at the end of this cycle.",
    failedTitle: "This month's payment didn't go through.",
    failedBody: (date: string) =>
      `UPI AutoPay was declined on ${date}. Your counter keeps working for 7 days. Update payment to keep it on.`,
    updatePayment: "Update payment",
  },
  settings: {
    limited: "Your access is limited right now.",
    limitedBody: "Contact Notchs support if you need it.",
    account: "Account & security",
    email: "Email",
    password: "Password",
    change: "Change",
    venueProfile: "Venue profile",
    teamAccess: "Team & access",
    billingPlan: "Billing & plan",
    notifications: "Notifications · Email",
    toggles: {
      counterOffline: {
        label: "Counter offline",
        note: "10+ min silent during opening hours",
      },
      weeklySummary: {
        label: "Weekly summary",
        note: "Mondays 9 AM, last week's visits",
      },
      newRatings: {
        label: "New ratings",
        note: "Daily digest, only if there are new ones",
      },
      notchCard: { label: "Notch Card ready", note: "1st of every month" },
      whatsapp: {
        label: "Also on WhatsApp",
        note: "Counter-offline alerts only",
      },
    },
    data: "Data & privacy",
    exportVisits: "Export verified visits (CSV)",
    exportSegments: "Export guest segments (CSV)",
    exportAction: "Export",
    exportNote:
      "Exports use pseudonymous guest IDs. Never names or phone numbers.",
    help: "Help",
    setupGuide: "Setup guide",
    whatsapp: "WhatsApp the Notchs team",
    chat: "Chat",
    chatToast: "WhatsApp support opens here once the team's number is set.",
    emailSupport: "Email",
    copy: "Copy",
    bookVisit: "Book a setup visit",
    pilot: "Pilot",
    book: "Book",
    bookToast: "Noted. The Notchs team will call you to book a visit.",
    /** Real venues: requests go to the team by email until there's a form for them. */
    bookSubject: (venue: string) => `Setup visit for ${venue}`,
    closeSubject: (venue: string) => `Close ${venue} on Notchs`,
    closeVenue: "Close venue",
    logOut: "Log out",
    deleteVenue: "Delete venue",
    passwordModal: {
      title: "Change password",
      current: "Current password",
      currentError: "Enter your current password.",
      next: "New password",
      nextError: "At least 10 characters.",
      nextHint: "At least 10 characters.",
      again: "Type it again",
      againError: "Doesn't match.",
      note: "This device stays logged in. Other devices are logged out.",
      done: "Password changed. Other devices are logged out.",
      minLength: 10,
    },
    emailModal: {
      title: "Change email",
      codeTitle: "Enter the code",
      next: "New email",
      nextError: "Enter a valid email.",
      password: "Your password",
      passwordError: "Enter your password.",
      note: "We email a 6-digit code to the new address. The old one gets a notice.",
      sendCode: "Send code",
      sentTo: (email: string) => `Sent to ${email}.`,
      code: "6-digit code",
      codeError: "Enter the 6 digits from the email.",
      confirm: "Confirm",
      done: "Email changed. A notice went to the old address.",
    },
    deleteModal: {
      title: (venue: string) => `Delete ${venue}?`,
      body: "The counter stops right away. Guests keep their past Notchs here, but no new ones. This can't be undone, so the Notchs team confirms with you by email first.",
      confirmLabel: "Type the venue name to confirm",
      request: "Request deletion",
      done: "Request sent. The Notchs team confirms by email before anything is deleted.",
    },
  },
} as const;
