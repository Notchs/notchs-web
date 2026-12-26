/** Date ranges the dashboard can show. */
export type DateRangeKey = "month" | "7d" | "30d";

/** ISO 8601 timestamp with its IST offset, as the API will send it. */
export type IsoDateTime = string;

/** Pseudonymous, per-venue guest ID. Never a name, number or photo. */
export type GuestId = string;

export type DateRangeOption = {
  key: DateRangeKey;
  label: string;
  comparisonLabel: string;
};

/** The venue and person shown in the sidebar menu. */
export type VenueSession = {
  venueName: string;
  venueInitial: string;
  area: string;
  city: string;
  memberName: string;
  memberRole: string;
  memberEmail: string;
  firstName: string;
};

export type NotificationKind = "card";

export type VenueNotification = {
  id: string;
  kind: NotificationKind;
  title: string;
  whenLabel: string;
  read: boolean;
};

export type VenueTrial = {
  daysLeft: number;
  startedOn: string;
  endsOn: string;
  /** With its year, where the date stands alone. */
  endsOnLong: string;
  percentUsed: number;
};

/** What the sidebar badges and the trial line need, on every page. */
export type VenueAccount = {
  /** False once Notchs is off here: no notching, and the numbers are hidden. */
  active: boolean;
  trial: VenueTrial | null;
  /** Since the venue joined. */
  soFar: { visits: number; sales: number };
  hasNewCard: boolean;
};

export type SessionResponse = {
  session: VenueSession;
  /** Missing while the API can't send it: no badges and no trial line then. */
  account?: VenueAccount;
  /** Reward codes waiting at the counter, for the badge on Verify. */
  waitingCodes: number;
  /**
   * What the login can do, as "module.action" keys, e.g. "rewards.edit". Read
   * them with useCan(). Missing from an API without venue roles.
   */
  permissions?: string[];
  notifications: VenueNotification[];
  ranges: DateRangeOption[];
};
