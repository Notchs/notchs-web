import type { Metadata } from "next";

import { adminConfig } from "@/config/admin";
import { adminRoutes } from "@/config/routes";
import { siteConfig } from "@/config/site";

export type SystemSectionKey = "team" | "roles" | "system";
export type SidebarSectionKey = Exclude<
  keyof typeof adminRoutes,
  SystemSectionKey | "profile" | "login" | "setPassword"
>;
export type AdminSectionKey = SidebarSectionKey | SystemSectionKey;

export type AdminSection<Key extends AdminSectionKey = AdminSectionKey> = {
  key: Key;
  label: string;
  href: string;
  description: string;
  /**
   * The API's module: its "view" tick opens the section's pages. Null for
   * System management, which only the Admin role opens.
   */
  module: string | null;
};

/** Sidebar order. Each section has a page under src/app/admin. */
export const adminSections: readonly AdminSection<SidebarSectionKey>[] = [
  {
    key: "dashboard",
    label: "Dashboard",
    href: adminRoutes.dashboard,
    description: "Venues, customers and Notchs at a glance.",
    module: "dashboard",
  },
  {
    key: "applications",
    label: "Applications",
    href: adminRoutes.applications,
    description: "Venues that registered themselves, waiting for review.",
    module: "venue_applications",
  },
  {
    key: "claims",
    label: "Claims",
    href: adminRoutes.claims,
    description:
      "Bill photos from customers whose counter phone wasn’t working. Check them within 30 days: WhatsApp deletes photos after that.",
    module: "claims",
  },
  {
    key: "rewards",
    label: "Rewards",
    href: adminRoutes.rewards,
    description:
      "Rewards venues suggest, waiting for approval, and venues asking for rewards. A reward goes live switched off; the venue switches it on.",
    module: "rewards",
  },
  {
    key: "redemptions",
    label: "Redemptions",
    href: adminRoutes.redemptions,
    description:
      "Rewards customers claimed at every venue, and what happened. View only.",
    module: "redemptions",
  },
  {
    key: "venues",
    label: "Venues",
    href: adminRoutes.venues,
    description: "The places where customers collect Notchs.",
    module: "venues",
  },
  {
    key: "customers",
    label: "Customers",
    href: adminRoutes.customers,
    description:
      "People who collect Notchs. Only the last 4 digits of a number show.",
    module: "customers",
  },
  {
    key: "notchs",
    label: "Notchs",
    href: adminRoutes.notchs,
    description: "Every Notch, newest first. Remove fraudulent ones here.",
    module: "notchs",
  },
  {
    key: "auditLog",
    label: "Audit log",
    href: adminRoutes.auditLog,
    description: "Who did what, and when. Newest first.",
    module: "audit_log",
  },
];

/** System management, in the profile menu. */
export const systemSections: readonly AdminSection<SystemSectionKey>[] = [
  {
    key: "team",
    label: "Team",
    href: adminRoutes.team,
    description:
      "The team’s admin accounts. What each role can do is set in the Roles editor.",
    module: null,
  },
  {
    key: "roles",
    label: "Roles editor",
    href: adminRoutes.roles,
    description:
      "What each role can see and do, in this panel and on the venue site. A change works from the next click.",
    module: null,
  },
  {
    key: "system",
    label: "System status",
    href: adminRoutes.system,
    description: "Whether the API can really send messages.",
    module: null,
  },
];

const allSections: readonly AdminSection[] = [
  ...adminSections,
  ...systemSections,
];

export const adminSectionByKey = (key: AdminSectionKey) =>
  allSections.find((section) => section.key === key) ?? allSections[0];

/** "/admin/venues" -> "/venues"; other paths unchanged. */
function withoutAppPath(path: string) {
  const { appPath } = adminConfig;
  return path === appPath || path.startsWith(`${appPath}/`)
    ? path.slice(appPath.length) || "/"
    : path;
}

/**
 * The section a page belongs to. Accepts both /venues (admin host) and
 * /admin/venues (rewritten path, and the links on team builds, where the panel
 * lives under /admin).
 */
export function adminSectionAt(pathname: string) {
  const path = withoutAppPath(pathname);
  return allSections.find(({ href }) => {
    const section = withoutAppPath(href);
    return section === "/"
      ? path === "/"
      : path === section || path.startsWith(`${section}/`);
  });
}

export const adminContent = {
  badge: "Admin",
  home: `${siteConfig.name} admin home`,
  nav: "Admin",
  menu: "Menu",
  profile: {
    title: "My profile",
    description: "Your details and how the panel looks to you.",
    name: "Name",
    email: "Email",
    role: "Role",
    open: (name: string) => `Account: ${name}`,
    view: "View profile",
    system: "System management",
    logOut: "Log out",
    loggingOut: "Logging out…",
  },
  theme: {
    label: "Theme",
    help: "Device follows your phone’s or computer’s setting. Your choice is remembered on this browser.",
    options: [
      { value: "device", label: "Device" },
      { value: "light", label: "Light" },
      { value: "dark", label: "Dark" },
    ],
  },
  pendingTitle: "Connects when the API is ready",
  pendingBody:
    "This section is laid out and waiting for its backend endpoints. Data shows up here once they are live.",
  emptyValue: "—",
  empty: "Nothing here yet.",
  loading: "Loading…",
  loadFailed: "Couldn't load this. Check the connection and try again.",
  retry: "Try again",
  actionFailed: "That didn't go through. Please try again.",
  noAccess: "You don’t have access to this page. Ask an admin.",
  denied: "Your role doesn’t allow this. Ask an admin.",
  previous: "Previous",
  next: "Next",
  totalLabel: (total: number) => `${total.toLocaleString("en-IN")} in total`,
  dashboard: {
    live: "Live venues",
    liveHint: (signed: number, paused: number) =>
      `${signed} approved, not live yet · ${paused} paused`,
    applications: "Applications to review",
    applicationsHint: "Venues waiting for approval",
    customers: "Customers",
    customersHint: (fresh: number) => `${fresh} new in the last 7 days`,
    notchs: "Notchs today",
    notchsHint: (week: number, refused: number) =>
      `${week} in the last 7 days · ${refused} scans refused today`,
  },
  venues: {
    search: "Search name or code",
    status: "Status",
    statusOptions: [
      { value: "", label: "All" },
      { value: "counter_live", label: "Live" },
      { value: "signed", label: "Approved, not live" },
      { value: "paused", label: "Paused" },
      { value: "closed", label: "Closed" },
    ],
    statusLabel: {
      pending: "Pending",
      signed: "Approved",
      counter_live: "Live",
      paused: "Paused",
      closed: "Closed",
    } as Record<string, string>,
    category: {
      cafe: "Café",
      restaurant: "Restaurant",
      bar: "Bar",
      hotel: "Hotel",
      turf_gym: "Turf or gym",
      other: "Other",
    } as Record<string, string>,
    columns: [
      "Venue",
      "Kind · area",
      "Status",
      "Counter phone",
      "Notchs 7d / all",
      "Scans (7 days)",
      "Joined",
      "",
    ],
    refused: (count: number) => `${count} refused`,
    notPaired: "Not paired",
    online: "Online",
    offline: "Offline",
    pause: "Pause",
    resume: "Resume",
    close: "Close",
    confirmClose: (name: string) =>
      `Close ${name}? Scans stop for good and it can't be reopened here.`,
    noLocation: "No location",
    setLocation: "Set location",
    changeLocation: "Change location",
    location: {
      title: (venue: string) => `Set location for ${venue}`,
      current: "Current position",
      none: "No position yet, so it doesn't show on the public map.",
      viewOnMaps: "View on Google Maps",
      newTab: "(opens in a new tab)",
      link: "Google Maps link",
      linkHint: "Open the place in Google Maps, tap Share and paste the link.",
      useCoordinates: "Enter coordinates instead",
      useLink: "Use a Google Maps link instead",
      latitude: "Latitude",
      longitude: "Longitude",
      coordinatesHint:
        "Paste both from Google Maps, e.g. 23.019468, 72.528920. Extra decimals are rounded to 6.",
      areaTitle: "Area (optional)",
      areaHint: "Leave empty to keep the venue's current area.",
      city: "City",
      area: "Area",
      chooseCity: "Choose a city",
      chooseArea: "Choose an area",
      areasLoading: "Loading areas…",
      save: "Save",
      saving: "Saving…",
      cancel: "Cancel",
      saved: "Location saved. The public map updates within a few minutes.",
      problems: "Please fix the marked fields.",
      messages: {
        linkRequired:
          "Paste the Google Maps link, or enter coordinates instead.",
        linkTooLong: "This link is too long. It can be up to 500 characters.",
        linkNotHttps: "The link must start with https://",
        latitudeRequired: "Enter the latitude.",
        longitudeRequired: "Enter the longitude.",
        notANumber: "Enter a number, like 23.019468.",
        latitudeRange: "Latitude goes from -90 to 90.",
        longitudeRange: "Longitude goes from -180 to 180.",
        unreadableLink:
          "We couldn't find an exact pin in this link. Enter the coordinates instead.",
        areaInvalid: "This area is not in the venue's city.",
        venueNotFound:
          "This venue doesn't exist any more. The list has been refreshed.",
        denied: "Your role doesn’t allow this. Ask an admin.",
        failed: "That didn't go through. Please try again.",
      },
    },
  },
  venue: {
    back: "All venues",
    notFound: "Venue not found",
    joined: (day: string) => `Joined ${day}`,
    signed: (day: string) => `Approved ${day}`,
    live: (day: string) => `Live since ${day}`,
    closed: (day: string) => `Closed ${day}`,
    edit: "Edit details",
    saved: "Saved.",
    yes: "Yes",
    no: "No",
    details: {
      title: "Details",
      name: "Name",
      category: "Kind of place",
      scanCode: "Scan code",
      tagline: "Tagline",
      description: "Description",
      address: "Address",
      landmark: "Landmark",
      phone: "Contact number",
      menu: "Menu link",
      website: "Website",
      instagram: "Instagram",
      amenities: "Amenities",
      discover: "Shown on Discover",
      hours: "Opening hours (IST)",
      dayClosed: "Closed",
    },
    days: {
      mon: "Mon",
      tue: "Tue",
      wed: "Wed",
      thu: "Thu",
      fri: "Fri",
      sat: "Sat",
      sun: "Sun",
    },
    location: {
      title: "Location",
      area: "Area",
      city: "City",
      coordinates: "Coordinates",
      notOnMap: "Not on the map yet",
    },
    numbers: {
      title: "Numbers",
      total: "Notchs in total",
      week: "Notchs in the last 7 days",
      founding: "Founding number",
      freeUntil: "Free until",
      rewards: "Rewards",
      on: "On",
      off: "Off",
      offAsked: (day: string) => `Off · asked for on ${day}`,
    },
    tags: { title: "Tags & menu", tags: "Tags", menu: "Menu" },
    counter: {
      title: "Counter phone",
      none: "No counter phone yet.",
      label: "Name",
      paired: "Paired",
      notPaired: "Not paired yet",
      state: "Now",
      online: "Online",
      offline: "Offline",
      lastSeen: "Last seen",
      model: "Model",
      version: "App version",
    },
    application: {
      title: "Application",
      none: "No application: this venue was added by the team.",
      open: "See approved applications",
    },
    history: { title: "History", open: "Open the audit log for this venue" },
    login: {
      title: "Owner login",
      none: "This venue has no login yet.",
      name: "Name",
      email: "Email",
      phone: "Phone",
      phoneEnding: (last4: string) => `••••••${last4}`,
      status: "Status",
      statusLabel: {
        invited: "Invited",
        active: "Active",
        disabled: "Turned off",
      } as Record<string, string>,
      passwordSet: "Password set",
      lastLogin: "Last login",
      never: "Never",
      sendLink: "Send new login link",
      confirmSendLink: (email: string) =>
        `Email ${email} a new link to set their password? Older links stop working.`,
      turnedOff: "This login is turned off.",
      fixEmail: "Fix email",
      newEmail: "The owner’s right email",
      fixEmailWarning:
        "Use this only when the email is wrong. The owner's password will be cleared and they'll be logged out everywhere. Only the new address gets a link to set a password.",
      saveEmail: "Change email",
      cancel: "Cancel",
      emailTaken: "Another venue login already uses this email.",
      emailUnchanged: "That's already their email.",
      emailNotAllowed: "Please use a permanent email address.",
      emailInvalid: "Enter a valid email.",
      signOut: "Log out everywhere",
      confirmSignOut: (name: string) =>
        `Log ${name} out on every phone and computer? They'll need their password to log in again.`,
      unblock: "Unblock",
      unblockHelp:
        "Use when the owner typed a wrong password too many times and is blocked for 15 minutes.",
      confirmUnblock: (name: string) =>
        `Unblock ${name}? They can try their password again straight away.`,
      unblocked: "Unblocked. They can try again now.",
      wasNotBlocked: "They weren't blocked.",
    },
    scans: {
      title: "Scans",
      range: "Period",
      ranges: [
        { value: "7d", label: "7 days" },
        { value: "30d", label: "30 days" },
      ],
      attempts: "Attempts",
      verified: "Verified",
      refused: "Refused",
      reasons: "Why scans were refused",
      columns: ["Time", "Result", "Notch #", "Customer", "Code", "Counter"],
      none: "–",
      deletedCustomer: "Deleted customer",
      newest: (shown: number, total: number) =>
        `Showing the newest ${shown} of ${total.toLocaleString("en-IN")} attempts.`,
      empty: {
        "7d": "No scan attempts in the last 7 days",
        "30d": "No scan attempts in the last 30 days",
      },
      /** A new reason shows as the API sends it, with spaces. */
      resultLabel: {
        verified: "Verified",
        unknown_venue: "Unknown venue",
        venue_unavailable: "Venue paused or closed",
        wrong_code: "Wrong code",
        expired_code: "Code expired",
        code_used: "Code already used",
        already_today: "Already got a Notch here today",
        daily_limit: "Daily limit reached",
        blocked_customer: "Customer blocked",
        too_many_attempts: "Too many tries",
      } as Record<string, string>,
    },
    form: {
      title: "Edit details",
      save: "Save",
      saving: "Saving…",
      cancel: "Cancel",
      categoryLocked:
        "The kind of place can't be changed: founding numbers and points depend on it.",
      chooseArea: "Choose an area",
      instagramHint: "A profile link or a handle.",
      hours: "Opening hours (IST)",
      opens: (day: string) => `${day}: opens`,
      closes: (day: string) => `${day}: closes`,
      to: "to",
      also: (times: string) => `and ${times}`,
      discover: "Show on Discover",
      locationInvalid: "That area isn't in this venue's city.",
      fixFirst: "Check the marked fields.",
      errors: {
        name: "Enter a name of 2 to 120 characters.",
        description: "Keep it under 280 characters.",
        phone: "Add a contact number.",
        phoneFormat: "Use digits, spaces, + and brackets (10 to 20).",
        area: "Choose the area.",
        address: "Add the full address.",
        url: "Start with https://, like https://example.com",
        instagram:
          "Use an Instagram link or handle, like instagram.com/venuename",
        times: "Enter both times.",
        sameTimes: "Closing time can't be the same as opening time.",
      },
    },
  },
  notchs: {
    venueFilter: "Venue code",
    status: "Status",
    statusOptions: [
      { value: "", label: "All" },
      { value: "valid", label: "Counted" },
      { value: "revoked", label: "Removed" },
    ],
    statusLabel: { valid: "Counted", revoked: "Removed" },
    columns: ["Notch", "Venue", "Customer", "When", "Points", "Status", ""],
    deletedCustomer: "Deleted account",
    visitNo: (n: number) => `Visit ${n} here`,
    remove: "Remove",
    reasonPrompt: (notchNo: number, venue: string) =>
      `Why remove Notch #${notchNo} at ${venue}? It stops counting for ranks and rewards.`,
  },
  customers: {
    search: "Search handle or name",
    status: "Status",
    statusOptions: [
      { value: "", label: "All" },
      { value: "active", label: "Active" },
      { value: "blocked", label: "Blocked" },
    ],
    statusLabel: { active: "Active", blocked: "Blocked" },
    columns: [
      "Customer",
      "Phone",
      "City",
      "Notchs",
      "Founding",
      "Joined · last seen",
      "Status",
      "",
    ],
    block: "Block",
    unblock: "Unblock",
    confirmBlock: (handle: string) =>
      `Block ${handle}? Their scans stop counting and the bot stops replying.`,
  },
  applications: {
    status: "Status",
    statusOptions: [
      { value: "pending", label: "Waiting for review" },
      { value: "approved", label: "Approved" },
      { value: "rejected", label: "Rejected" },
    ],
    statusLabel: {
      pending: "Waiting",
      approved: "Approved",
      rejected: "Rejected",
    },
    category: {
      cafe: "Café",
      restaurant: "Restaurant",
      bar: "Bar",
      hotel: "Hotel",
      turf_gym: "Turf or gym",
      other: "Other",
    } as Record<string, string>,
    empty: "No applications here.",
    contact: "Contact",
    email: "Email",
    landmark: "Landmark",
    maps: "Location",
    openMaps: "Open in Google Maps",
    notes: "Notes",
    area: "Area",
    noArea: "Choose later",
    approve: "Approve",
    reject: "Reject",
    confirmApprove: (venue: string, email: string) =>
      `Approve ${venue}? This creates the venue and emails ${email} a link to set their password.`,
    rejectPrompt: (venue: string) =>
      `Reject ${venue}? Optionally write the reason; it is emailed to the applicant.`,
  },
  claims: {
    status: "Status",
    statusOptions: [
      { value: "in_review", label: "Waiting for review" },
      { value: "approved", label: "Approved" },
      { value: "rejected", label: "Rejected" },
      { value: "awaiting_photo", label: "No photo yet" },
    ],
    statusLabel: {
      awaiting_photo: "No photo yet",
      in_review: "Waiting",
      approved: "Approved",
      rejected: "Rejected",
    } as Record<string, string>,
    empty: "No claims here.",
    customer: "Customer",
    visitDay: "Day of the visit",
    photoAt: "Photo sent",
    counter: "Counter phone last online",
    counterNever: "Never",
    reviewed: "Reviewed",
    reason: "Reason",
    notch: (no: number) => `Notch #${String(no).padStart(4, "0")}`,
    showPhoto: "Show bill photo",
    photoAlt: (venue: string) => `Bill photo for ${venue}`,
    photoGone:
      "The photo is no longer on WhatsApp (it keeps photos about 30 days).",
    photoFailed:
      "The photo didn’t load. WhatsApp may have deleted it, or try again.",
    approve: "Approve",
    reject: "Reject",
    confirmApprove: (venue: string, handle: string) =>
      `Approve ${handle}’s claim at ${venue}? This adds the Notch and its points.`,
    rejectPrompt: (venue: string) =>
      `Reject the claim at ${venue}? Write the reason (3 to 200 characters); the customer sees it.`,
    notified: "The customer was told on WhatsApp.",
    notNotified:
      "Saved. The customer sees it in their passport (WhatsApp only replies within 24 hours of their last message).",
  },
  rewards: {
    status: "Status",
    statusOptions: [
      { value: "pending", label: "Waiting for review" },
      { value: "live", label: "Approved" },
      { value: "rejected", label: "Turned down" },
    ],
    statusLabel: {
      pending: "Waiting",
      live: "Approved",
      rejected: "Turned down",
    } as Record<string, string>,
    empty: "No rewards here.",
    needs: "Needs",
    points: (points: number, visits: number) =>
      `${points} points · ${visits} visits`,
    cost: "Venue’s cost",
    rupees: (rupees: number) => `₹${rupees.toLocaleString("en-IN")}`,
    dailyLimit: "Daily limit",
    noLimit: "No limit",
    note: "Venue’s note",
    sent: "Sent",
    reviewed: "Reviewed",
    reviewNote: "Note to the venue",
    given: "Given this month",
    onNow: "Switched on by the venue",
    yes: "Yes",
    no: "No",
    venueRewards: "Rewards at this venue",
    venueOn: "On",
    venueOff: "Off: customers don’t see them",
    approve: "Approve",
    turnDown: "Turn down",
    confirmApprove: (reward: string, venue: string) =>
      `Approve ${reward} at ${venue}? It goes live switched off; the venue switches it on.`,
    turnDownPrompt: (reward: string, venue: string) =>
      `Turn down ${reward} at ${venue}? Write a note for the venue (up to 300 characters): say what would be approved instead.`,
    noteNeeded: "Write a note for the venue first.",
    requestsTitle: "Venues asking for rewards",
    requestsEmpty: "No venue is waiting for rewards.",
    asked: "Asked",
    switchOn: "Switch rewards on",
    switchOff: "Switch rewards off",
    confirmOn: (venue: string) =>
      `Switch rewards on for ${venue}? It can then suggest rewards, and customers see the approved ones it switches on.`,
    confirmOff: (venue: string) =>
      `Switch rewards off for ${venue}? Customers stop seeing its rewards; their points there stay safe.`,
  },
  redemptions: {
    totals: {
      claimed: "Claimed",
      given: "Given",
      rejected: "Refused",
      expired: "Expired",
      cancelled: "Cancelled",
      waiting: "Waiting",
      points: "Points given",
      cost: "Cost of rewards given",
    },
    withoutCost: (count: number) =>
      `(${count.toLocaleString("en-IN")} ${count === 1 ? "reward has" : "rewards have"} no cost entered)`,
    totalsNote: "These totals count every result, not only the one chosen.",
    venueCode: "Venue code",
    result: "Result",
    statusOptions: [
      { value: "", label: "All" },
      { value: "waiting", label: "Waiting" },
      { value: "given", label: "Given" },
      { value: "rejected", label: "Refused" },
      { value: "expired", label: "Expired" },
      { value: "cancelled", label: "Cancelled" },
    ],
    statusLabel: {
      waiting: "Waiting",
      given: "Given",
      rejected: "Refused",
      expired: "Expired",
      cancelled: "Cancelled",
    } as Record<string, string>,
    reasonLabel: {
      stock: "Out of stock",
      person: "Different person",
      changed_mind: "Customer changed their mind",
      other: "Other",
    } as Record<string, string>,
    handle: "Customer’s full @handle",
    since: "From",
    until: "To",
    apply: "Apply",
    checkFilters: "Check the filters",
    venueInvalid: "Check the filters: a venue code looks like VEN-7K3M9QX2.",
    handleInvalid:
      "Check the filters: enter the customer’s full handle, 3 to 30 letters, numbers, dots or underscores.",
    columns: [
      "Claimed",
      "Venue",
      "Reward",
      "Customer",
      "Points",
      "Result",
      "Closed",
    ],
    deletedCustomer: "Deleted customer",
    none: "–",
    empty: "No reward claims for these filters.",
    /** The section on a venue's page. */
    venue: {
      title: "Reward claims",
      period: "Last 30 days",
      days: (since: string, until: string) =>
        `Last 30 days: ${since} to ${until}`,
      seeAll: "See all claims",
      warnings: "Worth checking",
    },
  },
  auditLog: {
    history: "History",
    historyOf: (ref: string) => `History of ${ref}`,
    since: "From",
    until: "To",
    actorType: "Who",
    actorOptions: [
      { value: "", label: "All" },
      { value: "admin", label: "Admins" },
      { value: "venue_member", label: "Venues" },
      { value: "user", label: "Customers" },
      { value: "device", label: "Counter phones" },
      { value: "system", label: "System" },
      { value: "public", label: "Visitors" },
    ],
    actor: "Who (code or @handle)",
    about: "About (code or @handle)",
    actorInvalid:
      "In Who, enter a code like VEN-12345678 or a customer’s @handle.",
    aboutInvalid:
      "In About, enter a code like VEN-12345678 or a customer’s @handle.",
    action: "Action",
    /** A group of actions ends in a dot. */
    actionOptions: [
      { value: "", label: "All" },
      { value: "auth.", label: "Logins and passwords" },
      { value: "admin.", label: "Admins" },
      { value: "admin_role.", label: "Team roles" },
      { value: "application.", label: "Applications" },
      { value: "venue.", label: "Venues" },
      { value: "venue_member.", label: "Venue logins" },
      { value: "venue_role.", label: "Venue roles" },
      { value: "counter.", label: "Counter phones" },
      { value: "customer.", label: "Customers" },
      { value: "claim.", label: "Claims" },
      { value: "reward.", label: "Rewards" },
      { value: "redemption.", label: "Rewards claimed" },
      { value: "visit.", label: "Notchs removed" },
      { value: "tag.", label: "Tags" },
      { value: "referral.", label: "Invites" },
      { value: "whatsapp.", label: "WhatsApp tests" },
    ],
    apply: "Apply",
    rangeInvalid: "Choose a start before the end, at most a year apart.",
    empty: "Nothing recorded for these filters",
    columns: ["When", "Who", "Action", "About", ""],
    actorTag: {
      admin: "Admin",
      venue_member: "Venue",
      user: "Customer",
      device: "Counter",
      system: "System",
      public: "Visitor",
    } as Record<string, string>,
    /** Shown when an entry has neither a name nor a code. */
    unnamed: { system: "System", public: "Visitor" } as Record<string, string>,
    detailsOf: (action: string) => `Details: ${action}`,
    before: "Before",
    after: "After",
    ip: "IP address",
    requestId: "Request id",
    yes: "Yes",
    no: "No",
    actionLabel: {
      "auth.login": "Logged in",
      "auth.login_failed": "Failed login",
      "auth.login_link_sent": "Login link sent",
      "auth.login_link_refused": "Login link refused",
      "auth.logout": "Logged out",
      "auth.password_set": "Password set",
      "auth.password_changed": "Password changed",
      "auth.password_reset_requested": "Password reset requested",
      "auth.reauth_failed": "Wrong current password",
      "auth.session_reuse_detected": "Stolen session blocked",
      "auth.email_change_requested": "Email change requested",
      "auth.email_changed": "Email changed",
      "auth.session_expired": "Logged out automatically",
      "auth.dev_login": "Logged in as customer (test tool)",
      "admin.created": "Admin created",
      "admin.invited": "Admin invited",
      "admin.updated": "Admin updated",
      "admin.link_sent": "Set-password link sent",
      "admin_role.permissions_changed": "Role’s permissions changed",
      "admin_role.created": "Role created",
      "admin_role.renamed": "Role renamed",
      "admin_role.deleted": "Role deleted",
      "application.email_code_sent": "Application: email code sent",
      "application.email_verified": "Application: email verified",
      "application.submitted": "Application submitted",
      "application.approved": "Application approved",
      "application.rejected": "Application rejected",
      "venue.created": "Venue created",
      "venue.profile_updated": "Venue profile edited",
      "venue.tags_updated": "Venue tags changed",
      "venue.items_updated": "Venue menu changed",
      "venue.location_changed": "Venue location changed",
      "venue.status_changed": "Venue status changed",
      "venue.rewards_requested": "Rewards requested",
      "venue.rewards_switched": "Rewards switched on/off",
      "venue_role.permissions_changed": "Venue role’s permissions changed",
      "venue_member.created": "Venue login created",
      "venue_member.link_sent": "Venue login link sent",
      "venue_member.email_changed": "Venue login email fixed",
      "venue_member.signed_out": "Venue logged out everywhere",
      "venue_member.unblocked": "Venue login unblocked",
      "counter.pairing_link_created": "Counter pairing link made",
      "counter.paired": "Counter phone paired",
      "counter.renamed": "Counter phone renamed",
      "counter.unpaired": "Counter phone removed",
      "customer.created": "Customer joined",
      "customer.consent_given": "Agreed to privacy notice",
      "customer.profile_updated": "Profile edited",
      "customer.photo_changed": "Photo changed",
      "customer.leaderboard_visibility_changed":
        "Leaderboard visibility changed",
      "customer.phone_change_started": "Phone change started",
      "customer.phone_changed": "Phone number changed",
      "customer.phone_change_refused": "Phone change refused",
      "customer.status_changed": "Customer blocked/unblocked",
      "customer.deleted": "Account deleted",
      "claim.started": "Claim started",
      "claim.photo_attached": "Bill photo sent",
      "claim.photo_viewed": "Bill photo viewed",
      "claim.approved": "Claim approved",
      "claim.rejected": "Claim rejected",
      "reward.suggested": "Reward suggested",
      "reward.approved": "Reward approved",
      "reward.turned_down": "Reward turned down",
      "reward.switched": "Reward switched on/off",
      "reward.sent_again": "Reward sent again",
      "redemption.claimed": "Reward claimed",
      "redemption.given": "Reward given",
      "redemption.rejected": "Reward refused",
      "visit.revoked": "Notch removed",
      "tag.created": "Tag created",
      "tag.updated": "Tag edited",
      "tag.deleted": "Tag deleted",
      "referral.inviter_added": "Inviter added",
      "whatsapp.simulated": "WhatsApp test message",
    } as Record<string, string>,
  },
  system: {
    title: "Outside services",
    intro:
      "A “dry run” only writes them to the server log, so nobody receives anything.",
    email: "Email",
    whatsapp: "WhatsApp",
    botCheck: "Bot check on forms",
    links: "Links in messages open",
    emailState: {
      sending: "Sending",
      dry_run: "Dry run: emails are not sent",
      local_smtp: "Local test inbox: emails are not sent",
      not_configured: "Not set up: emails fail",
    } as Record<string, string>,
    emailFix:
      "On the API (Render → Environment) set EMAIL_DRY_RUN=false and RESEND_API_KEY, and verify the sending domain in Resend.",
    whatsappState: {
      sending: "Sending",
      dry_run: "Dry run: replies are not sent",
      not_configured: "Not set up: replies fail",
    } as Record<string, string>,
    whatsappFix:
      "On the API set WHATSAPP_DRY_RUN=false, WHATSAPP_ACCESS_TOKEN and WHATSAPP_PHONE_NUMBER_ID.",
    webhookMissing:
      "Meta can't reach the bot yet: set WHATSAPP_APP_SECRET and WHATSAPP_VERIFY_TOKEN, then add the webhook in Meta.",
    numberMissing:
      "WHATSAPP_PUBLIC_NUMBER isn't set, so counter phones can't show a scan QR.",
    botState: {
      on: "On",
      off: "Off",
      not_configured: "Not set up: forms are refused",
    } as Record<string, string>,
    botFix: "On the API set TURNSTILE_SECRET (from Cloudflare Turnstile).",
    testEmail: "Send me a test email",
    testing: "Sending…",
    from: (address: string) => `From ${address}`,
    environment: (name: string, version: string) =>
      `API: ${name} · v${version}`,
  },
  password: {
    title: "Change my password",
    current: "Current password",
    next: "New password (10 or more characters)",
    save: "Change password",
    done: "Password changed. Other devices were logged out.",
  },
  roles: {
    role: "Role",
    people: (count: number) => `${count} ${count === 1 ? "person" : "people"}`,
    venues: (count: number) => `${count} ${count === 1 ? "venue" : "venues"}`,
    /** The dropdown's two groups. */
    teamGroup: "Notchs team",
    venueGroup: "Venue",
    option: (name: string, people: string) => `${name} · ${people}`,
    needNew: "Need a new role? Ask a developer.",
    module: "Module",
    /** The grid's columns. Its rows always come from GET /admin/permissions. */
    actions: [
      { action: "view", label: "View" },
      { action: "create", label: "Create" },
      { action: "edit", label: "Edit" },
      { action: "delete", label: "Delete" },
    ],
    box: (module: string, action: string) => `${module}: ${action}`,
    none: "–",
    notAvailable: "Not available",
    locked: "Admin always has everything and can’t be changed.",
    alwaysOn: "Always allowed, so venues can always reach their login.",
    save: "Save",
    saving: "Saving…",
    unsaved: "You have unsaved changes.",
    saved: "Saved. Works from their next click.",
    savedVenues: "Saved for every venue.",
    confirmVenues:
      "This changes what every venue can do, from their next click. Continue?",
    leave: "You have unsaved changes. Leave without saving them?",
    errors: {
      locked: "Admin can’t be changed.",
      permissionUnknown: "The permission list changed. Reload the page.",
      notFound: "That role is gone. These are the roles now.",
    },
  },
  team: {
    addTitle: "Add someone",
    name: "Name",
    email: "Email",
    role: "Role",
    chooseRole: "Choose a role",
    add: "Add and email a link",
    added: (email: string) =>
      `Added. ${email} will get a link to set a password.`,
    head: ["Name", "Email", "Role", "Status", "Last login", ""],
    you: "You",
    active: "Active",
    off: "Turned off",
    noPassword: "Hasn’t set a password yet",
    turnOff: "Turn off",
    turnOn: "Turn on",
    sendLink: "Send new link",
    linkSent: "Sent a new link.",
    confirmOff: (name: string) =>
      `Turn off ${name}? They’re logged out straight away and can’t log in until turned back on.`,
  },
  auth: {
    brand: {
      kicker: "Admin",
      title: "Your platform. Your control.",
      description:
        "Review venues that apply, keep accounts in good standing and check every Notch.",
      preview: { label: "Total Notchs", value: "12.5K", change: "+12%" },
    },
    helpSubject: "Admin login help",
    kicker: "Admin log in",
    loginTitle: "Log in to your admin account",
    loggingIn: "Logging in…",
    sending: "Sending…",
    saving: "Saving…",
    email: "Email",
    password: "Password",
    login: "Log in",
    loginHelp: "New admins get a link by email from the Notchs team.",
    forgot: "Forgot password?",
    forgotTitle: "Reset your password",
    forgotHelp:
      "Enter your admin email. We'll email you a link to set a new password.",
    forgotSend: "Email me a link",
    forgotSentStamp: "Link sent",
    forgotSentTitle: "Check your email",
    forgotSent:
      "If that email belongs to an admin, a link is on its way. Not there in a minute? Check spam.",
    backToLogin: "Back to log in",
    setTitle: "Set your password",
    newPassword: "New password (10 or more characters)",
    confirm: "Type it again",
    save: "Save and log in",
    mismatch: "The two passwords don't match.",
    noToken:
      "This page needs the link from your email. Ask the team for a new one.",
  },
} as const;

const adminTitle = `${siteConfig.name} Admin`;

/** Shared by every admin page: never indexed. */
export const adminMetadata: Metadata = {
  title: adminTitle,
  robots: { index: false, follow: false },
};

/**
 * Absolute, because a layout's title template skips the page in its own
 * folder (the dashboard), and the root "· Notchs" template must not apply.
 */
export const adminSectionMetadata = (key: AdminSectionKey): Metadata => ({
  title: { absolute: `${adminSectionByKey(key).label} · ${adminTitle}` },
});

export const adminVenueMetadata: Metadata = {
  title: { absolute: `Venue · ${adminTitle}` },
};

export const adminProfileMetadata: Metadata = {
  title: { absolute: `${adminContent.profile.title} · ${adminTitle}` },
};
