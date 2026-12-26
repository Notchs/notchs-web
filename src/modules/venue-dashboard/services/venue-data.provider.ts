import type {
  AnalyticsResponse,
  BillingResponse,
  CodeCheck,
  ComplaintInput,
  ComplaintsResponse,
  CounterResponse,
  CustomersResponse,
  DateRangeKey,
  DiscoverResponse,
  FoundingVenueResponse,
  NotchCardResponse,
  NotificationPreferences,
  PairingLink,
  OverviewResponse,
  PlanChoice,
  RedemptionsResponse,
  RejectReason,
  RevenueResponse,
  RewardsResponse,
  RewardSuggestion,
  SessionResponse,
  SettingsResponse,
  TeamResponse,
  MemberRole,
  VenueProfile,
  VenueProfileResponse,
  VisitsResponse,
} from "../types";

/** One contract, two implementations: mock today, the API later. */
export type VenueDataProvider = {
  getSession(): Promise<SessionResponse>;
  logOut(): Promise<void>;
  markNotificationsRead(): Promise<void>;

  getOverview(range: DateRangeKey): Promise<OverviewResponse>;
  getCustomers(range: DateRangeKey): Promise<CustomersResponse>;
  getVisits(range: DateRangeKey): Promise<VisitsResponse>;
  reportVisit(reference: string): Promise<void>;
  getNotchCard(): Promise<NotchCardResponse>;
  getFoundingVenue(): Promise<FoundingVenueResponse>;
  getAnalytics(range: DateRangeKey): Promise<AnalyticsResponse>;

  getRevenue(): Promise<RevenueResponse>;
  /** Typed in by the venue, in rupees. Null clears one. */
  saveSales(
    averageBill: number | null,
    totalSales: number | null,
  ): Promise<void>;

  getDiscover(range: DateRangeKey): Promise<DiscoverResponse>;

  getRewards(): Promise<RewardsResponse>;
  setRewardOn(id: string, on: boolean): Promise<void>;
  /** Goes to the Notchs team; live only once they approve it. */
  suggestReward(suggestion: RewardSuggestion): Promise<void>;
  /** A turned-down reward, edited and sent for approval again. */
  sendRewardAgain(id: string, suggestion: RewardSuggestion): Promise<void>;
  requestRewardsAccess(): Promise<void>;

  getRedemptions(): Promise<RedemptionsResponse>;
  checkCode(code: string): Promise<CodeCheck>;
  confirmRedemption(id: string): Promise<void>;
  /** The points go straight back to the customer. */
  rejectRedemption(id: string, reason: RejectReason): Promise<void>;

  getComplaints(): Promise<ComplaintsResponse>;
  submitComplaint(input: ComplaintInput): Promise<void>;

  /** `withNumbers`: the login can see insights, where its numbers are. */
  getCounter(withNumbers: boolean): Promise<CounterResponse>;
  renameCounter(name: string): Promise<void>;
  /** A fresh 10-minute pairing link; opening it on a phone pairs it. */
  pairCounter(): Promise<PairingLink>;
  removeCounter(): Promise<void>;

  getVenueProfile(): Promise<VenueProfileResponse>;
  saveVenueProfile(profile: VenueProfile): Promise<void>;

  getTeam(): Promise<TeamResponse>;
  inviteMember(email: string, role: MemberRole): Promise<void>;
  removeMember(id: string): Promise<void>;

  getBilling(): Promise<BillingResponse>;
  /** What happens after the trial; also restarts Notchs once it's off. */
  choosePlan(plan: PlanChoice): Promise<void>;

  getSettings(): Promise<SettingsResponse>;
  saveNotificationPreferences(
    preferences: NotificationPreferences,
  ): Promise<void>;
  changePassword(current: string, next: string): Promise<void>;
  requestEmailChange(email: string, password: string): Promise<void>;
  confirmEmailChange(code: string): Promise<void>;
  requestVenueDeletion(): Promise<void>;
};
