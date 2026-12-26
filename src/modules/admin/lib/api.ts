import { apiConfig } from "@/config/api";
import { watchRefusals } from "@/shared/lib/refusals";
import { sessionRequest } from "@/shared/lib/session";
import type { ApiSuccess } from "@/shared/types/api";
import type { PermissionAction } from "@/shared/types/permissions";
import type { ApiVenueProfile } from "@/shared/types/venue-profile";

import type { LocationRequest } from "./venue-location";

/** The admin panel's calls (notchs-api `admin_panel`, `venue_applications`, `claims`, admin auth). */

export type Paginated<T> = {
  items: T[];
  total: number;
  page: number;
  size: number;
  pages: number;
};

export type AdminMe = {
  id: string;
  name: string;
  email: string;
  /** "admin" is the Admin role; "reviewer" is any other: see role_name. */
  role: "admin" | "reviewer";
  role_code: string;
  role_name: string;
  /** "module.action" keys, e.g. "venues.edit". Read them with useCan(). */
  permissions: string[];
};

/** One row of the Roles editor. Actions not listed don't exist for the module. */
export type PermissionModule = {
  module: string;
  label: string;
  actions: { action: PermissionAction; description: string }[];
  /** Every login has it, whatever its role: shown ticked, never sent. */
  always_on: boolean;
};

export type AdminRole = {
  admin_role_code: string;
  name: string;
  description: string | null;
  /** The Admin role: it has everything and can't be changed. */
  is_locked: boolean;
  member_count: number;
  permissions: string[];
};

export type Overview = {
  calculated_at: string;
  venues_live: number;
  venues_signed: number;
  venues_paused: number;
  applications_pending: number;
  customers: number;
  new_customers_last_7_days: number;
  notchs_today: number;
  notchs_last_7_days: number;
  scans_refused_today: number;
};

export type AdminVenue = {
  venue_code: string;
  name: string;
  category: string;
  area: string | null;
  status: string;
  joined_at: string;
  counter_paired: boolean;
  counter_online: boolean;
  counter_last_seen_at: string | null;
  total_notchs: number;
  notchs_last_7_days: number;
  /** Both null until the venue is located; it can't show on the public map then. */
  latitude: string | null;
  longitude: string | null;
  /** Scan attempts since midnight 6 days ago, India time. */
  scans_last_7_days: number;
  refused_scans_last_7_days: number;
};

/** PATCH /admin/venues/{code}/location: where the venue is now. */
export type VenueLocation = {
  venue_code: string;
  latitude: string | null;
  longitude: string | null;
  area: string | null;
};

export type ScanRange = "7d" | "30d";

/** One scan attempt. The customer's handle, never their number. */
export type AdminScan = {
  received_at: string;
  /** "verified", or why it was refused. */
  scan_result: string;
  notch_number: number | null;
  /** Null once the customer has deleted their account. */
  customer_handle: string | null;
  code: string | null;
  counter_name: string | null;
};

/** GET /admin/venues/{code}/scans. */
export type AdminVenueScans = {
  venue_code: string;
  range: ScanRange;
  /** Every attempt in the range. */
  scan_totals: {
    total_scans: number;
    verified: number;
    /** How many, by reason. */
    refused: Record<string, number>;
  };
  /** Newest first, at most 500. */
  scans: AdminScan[];
};

/** The venue's counter phone. */
export type AdminVenueCounter = {
  label: string;
  status: string;
  paired: boolean;
  online: boolean;
  paired_at: string | null;
  last_seen_at: string | null;
  device_model: string | null;
  app_version: string | null;
};

/** A login to the venue site. The number is only ever its last 4 digits. */
export type AdminVenueLogin = {
  name: string;
  email: string;
  phone_last_4: string;
  role: string;
  status: "invited" | "active" | "disabled";
  password_set: boolean;
  last_login_at: string | null;
  created_at: string;
};

/** GET /admin/venues/{code}: everything about one venue. */
export type AdminVenueDetail = {
  profile: ApiVenueProfile;
  /** Why it is paused or closed. */
  status_reason: string | null;
  joined_at: string;
  signed_at: string | null;
  live_at: string | null;
  closed_at: string | null;
  /** Decimals, sent as text. Null: not on the map yet. */
  latitude: string | number | null;
  longitude: string | number | null;
  founding_number: number | null;
  /** A day, "2027-03-01". */
  free_until: string | null;
  rewards_enabled: boolean;
  rewards_requested_at: string | null;
  total_notchs: number;
  notchs_last_7_days: number;
  tags: string[];
  menu_items: string[];
  application_code: string | null;
  counter: AdminVenueCounter | null;
  /** Oldest first. */
  logins: AdminVenueLogin[];
};

/**
 * What PATCH /admin/venues/{code} takes: only the fields sent change. The kind
 * of place is not one of them.
 */
export type VenueChanges = Partial<
  Pick<
    ApiVenueProfile,
    | "name"
    | "tagline"
    | "full_description"
    | "address"
    | "landmark"
    | "area_id"
    | "opening_hours"
    | "menu_url"
    | "website_url"
    | "instagram_handle"
    | "contact_phone"
    | "amenities"
    | "visible_on_discover"
  >
>;

export type AdminNotch = {
  venue_code: string;
  venue_name: string;
  notch_number: number;
  customer_handle: string | null;
  visit_date: string;
  visited_at: string;
  visit_number_here: number;
  status: "valid" | "revoked";
  points: number;
};

export type AdminCustomer = {
  handle: string;
  name: string | null;
  phone_last_4_digits: string;
  city: string | null;
  status: "active" | "blocked";
  founding_member_number: number | null;
  total_notchs: number;
  joined_at: string;
  last_seen_at: string | null;
};

export type Application = {
  id: string;
  application_code: string;
  status: "pending" | "approved" | "rejected";
  venue_name: string;
  category: string;
  city_id: string;
  google_maps_url: string;
  landmark: string | null;
  contact_name: string;
  email: string;
  phone: string;
  notes: string | null;
  created_at: string;
};

/** A bill-photo claim (notchs-api `claims`). The customer's handle, never their number. */
export type AdminClaim = {
  claim_code: string;
  status: "awaiting_photo" | "in_review" | "approved" | "rejected";
  venue_name: string;
  venue_code: string;
  category_name: string;
  customer_handle: string;
  visit_date: string;
  created_at: string;
  photo_received_at: string | null;
  photo_available: boolean;
  counter_last_seen_at: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  reject_reason: string | null;
  notch_number: number | null;
};

export type ClaimDecision = { claim: AdminClaim; customer_notified: boolean };

/** A venue's reward, for the Notchs team to review (notchs-api `rewards`). */
export type AdminReward = {
  reward_code: string;
  name: string;
  points_needed: number;
  visits_needed: number;
  cost_rupees: number | null;
  daily_limit: number | null;
  /** The venue's note for the team, e.g. "Only before 6 PM". */
  note: string | null;
  status: "pending" | "live" | "rejected";
  is_on: boolean;
  given_this_month: number;
  switched_at: string | null;
  sent_at: string;
  reviewed_at: string | null;
  /** Shown to the venue when turned down. */
  review_note: string | null;
  venue_code: string;
  venue_name: string;
  /** Whether customers of this venue see rewards at all. */
  venue_rewards_enabled: boolean;
};

/** A venue that asked for rewards and doesn't have them yet. */
export type RewardsAccessRequest = {
  venue_code: string;
  venue_name: string;
  venue_status: string;
  access_requested_at: string;
};

export type VenueRewardsState = {
  venue_code: string;
  venue_name: string;
  rewards_enabled: boolean;
  access_requested_at: string | null;
};

/**
 * One reward a customer claimed (notchs-api `admin_panel`). The customer's
 * handle, never their number, and never the 4-digit counter code.
 */
export type AdminRedemption = {
  redemption_code: string;
  claimed_at: string;
  venue_code: string;
  venue_name: string;
  reward_code: string;
  reward_name: string;
  /** Null once the customer has deleted their account. */
  customer_handle: string | null;
  points: number;
  /** waiting, given, rejected, expired or cancelled. */
  status: string;
  /** stock, person, changed_mind or other; only when rejected. */
  reject_reason: string | null;
  /** Null while waiting. */
  closed_at: string | null;
};

export type RedemptionTotals = {
  claimed: number;
  waiting: number;
  given: number;
  rejected: number;
  /** Only the reasons that occurred. */
  rejected_by_reason: Record<string, number>;
  expired: number;
  cancelled: number;
  points_given: number;
  cost_rupees_given: number;
  /** Rewards given that have no cost entered, so the cost leaves them out. */
  given_without_cost: number;
};

/** GET /admin/redemptions. The totals ignore the result filter. */
export type AdminRedemptions = Paginated<AdminRedemption> & {
  /** Days in India, both included. */
  since: string;
  until: string;
  totals: RedemptionTotals;
};

/** GET /admin/venues/{code}/redemptions: always the last 30 days. */
export type AdminVenueRedemptions = {
  venue_code: string;
  since: string;
  until: string;
  totals: RedemptionTotals;
  /** Hints for the team, not proof. The API works them out. */
  warnings: { kind: string; count: number; message: string }[];
};

/** What one kind of venue login can do, the same at every venue. */
export type VenueRole = {
  /** "owner". */
  role: string;
  name: string;
  member_count: number;
  permissions: string[];
};

/** An admin account, in Team (notchs-api `admin_users`). */
export type AdminAccount = {
  id: string;
  admin_user_code: string;
  name: string;
  email: string;
  role_code: string;
  role_name: string;
  is_active: boolean;
  has_password: boolean;
  last_login_at: string | null;
  created_at: string;
};

/** GET /admin/system: on/off states of the API's outside services, never keys. */
export type SystemStatus = {
  environment: string;
  version: string;
  email: "sending" | "dry_run" | "local_smtp" | "not_configured";
  email_from: string;
  whatsapp: "sending" | "dry_run" | "not_configured";
  whatsapp_webhook_ready: boolean;
  whatsapp_number_set: boolean;
  captcha_status: "on" | "off" | "not_configured";
  customer_app_url: string;
  venue_app_url: string;
  admin_app_url: string;
};

/**
 * One entry of the audit log (notchs-api `audit`). People appear by code or
 * @handle, never by phone number or email.
 */
export type AuditLogEntry = {
  at: string;
  action: string;
  actor: {
    /** admin, venue_member, user (a customer), device, system or public. */
    type: string;
    ref: string | null;
    name: string | null;
  };
  entity_type: string;
  entity_ref: string | null;
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
  ip_address: string | null;
  request_id: string | null;
};

export type Option = { value: string; label: string };

type Query = Record<string, string | number | undefined>;

// Renews the admin's login when a call needs it (src/shared/lib/session.ts).
const sessionCall = sessionRequest("admin");

const watched = watchRefusals(sessionCall, [
  "admin.permission_denied",
  "auth.admin_role_required",
]);
const { request } = watched;
export const { isRefused, onRefused } = watched;

async function get<T>(path: string, query?: Query, cache?: RequestCache) {
  const response = await request<ApiSuccess<T>>(path, { query, cache });
  if (response.data === undefined) throw new Error(`No data from ${path}`);
  return response.data;
}

async function send(path: string, method: string, body?: unknown) {
  await request<ApiSuccess<unknown>>(path, { method, body });
}

/** For changes whose answer is shown: the API's message, and its data if any. */
async function change<T>(path: string, method: string, body?: unknown) {
  return request<ApiSuccess<T>>(path, { method, body });
}

async function decide(path: string, body?: unknown) {
  const response = await request<ApiSuccess<ClaimDecision>>(path, {
    method: "POST",
    body,
  });
  if (response.data === undefined) throw new Error(`No data from ${path}`);
  return response.data;
}

const venuePath = (code: string) => `/admin/venues/${encodeURIComponent(code)}`;
const claimPath = (code: string) => `/admin/claims/${encodeURIComponent(code)}`;

export const adminApi = {
  me: () => get<AdminMe>("/admin/me"),
  login: (email: string, password: string) =>
    send("/admin/auth/login", "POST", { email, password }),
  setPassword: (token: string, password: string) =>
    send("/admin/auth/set-password", "POST", { token, password }),
  logout: () => send("/auth/admin/logout", "POST"),
  /** Same answer whether or not the email is an admin's. */
  forgotPassword: (email: string, turnstileToken: string) =>
    send("/admin/auth/forgot-password", "POST", {
      email,
      turnstile_token: turnstileToken,
    }),

  overview: () => get<Overview>("/admin/overview"),
  venues: (query: Query) => get<Paginated<AdminVenue>>("/admin/venues", query),
  setVenueStatus: (code: string, status: string) =>
    send(`${venuePath(code)}/status`, "PATCH", { status }),
  /** The API reads the pin from a Google Maps link itself. */
  setVenueLocation: async (code: string, location: LocationRequest) => {
    const response = await request<ApiSuccess<VenueLocation>>(
      `${venuePath(code)}/location`,
      { method: "PATCH", body: location },
    );
    if (response.data === undefined) throw new Error("No location in reply");
    return response.data;
  },
  venue: (code: string) => get<AdminVenueDetail>(venuePath(code)),
  /** Never kept by the browser: it shows who was where. */
  venueScans: (code: string, range: ScanRange) =>
    get<AdminVenueScans>(`${venuePath(code)}/scans`, { range }, "no-store"),
  /** Never kept by the browser, like the scans. */
  venueRedemptions: (code: string) =>
    get<AdminVenueRedemptions>(
      `${venuePath(code)}/redemptions`,
      undefined,
      "no-store",
    ),
  /** Answers with the whole venue. */
  updateVenue: async (code: string, changes: VenueChanges) => {
    const { data } = await change<AdminVenueDetail>(
      venuePath(code),
      "PATCH",
      changes,
    );
    if (data === undefined) throw new Error("No data from a venue update");
    return data;
  },
  sendOwnerLink: (code: string) =>
    change(`${venuePath(code)}/owner/send-link`, "POST"),
  /** Clears the owner's password and ends their logins. */
  changeOwnerEmail: (code: string, email: string) =>
    change(`${venuePath(code)}/owner/email`, "PUT", { email }),
  signOwnerOut: (code: string) =>
    change(`${venuePath(code)}/owner/sign-out`, "POST"),
  unblockOwner: (code: string) =>
    change<{ was_blocked: boolean }>(
      `${venuePath(code)}/owner/unblock`,
      "POST",
    ),
  notchs: (query: Query) => get<Paginated<AdminNotch>>("/admin/notchs", query),
  revoke: (code: string, notchNo: number, reason: string) =>
    send(
      `/admin/venues/${encodeURIComponent(code)}/notchs/${notchNo}/revoke`,
      "POST",
      { reason },
    ),
  customers: (query: Query) =>
    get<Paginated<AdminCustomer>>("/admin/customers", query),
  setCustomerStatus: (handle: string, status: string) =>
    send(`/admin/customers/${encodeURIComponent(handle)}/status`, "PATCH", {
      status,
    }),

  applications: (query: Query) =>
    get<Paginated<Application>>("/admin/venue-applications", query),
  approve: (id: string, areaId: string | null) =>
    send(`/admin/venue-applications/${id}/approve`, "POST", {
      area_id: areaId,
    }),
  reject: (id: string, reason: string, notify: boolean) =>
    send(`/admin/venue-applications/${id}/reject`, "POST", {
      reason: reason || null,
      notify,
    }),
  claims: (query: Query) => get<Paginated<AdminClaim>>("/admin/claims", query),
  /** For an <img>: the API fetches it from WhatsApp, with the admin's cookie. */
  claimPhotoUrl: (code: string) =>
    `${apiConfig.baseUrl}${claimPath(code)}/photo`,
  approveClaim: (code: string) => decide(`${claimPath(code)}/approve`),
  rejectClaim: (code: string, reason: string) =>
    decide(`${claimPath(code)}/reject`, { reason }),
  rewards: (query: Query) =>
    get<Paginated<AdminReward>>("/admin/rewards", query),
  approveReward: (code: string) =>
    send(`/admin/rewards/${encodeURIComponent(code)}/approve`, "POST"),
  /** The note (1 to 300 characters) is shown to the venue. */
  turnDownReward: (code: string, reviewNote: string) =>
    send(`/admin/rewards/${encodeURIComponent(code)}/turn-down`, "POST", {
      review_note: reviewNote,
    }),
  rewardsAccessRequests: (query: Query) =>
    get<Paginated<RewardsAccessRequest>>(
      "/admin/rewards/access-requests",
      query,
    ),
  /** Rewards on or off for a whole venue. */
  setVenueRewards: (code: string, enabled: boolean) =>
    send(`/admin/venues/${encodeURIComponent(code)}/rewards`, "PATCH", {
      rewards_enabled: enabled,
    }),
  /** Every venue's reward claims, newest first. */
  redemptions: (query: Query) =>
    get<AdminRedemptions>("/admin/redemptions", query, "no-store"),
  /** Newest first. */
  auditLogs: (query: Query) =>
    get<Paginated<AuditLogEntry>>("/admin/audit-logs", query),
  system: () => get<SystemStatus>("/admin/system"),
  /** Resolves to the API's message; a refusal throws with the provider's reason. */
  sendTestEmail: async () =>
    (
      await request<ApiSuccess<unknown>>("/admin/system/test-email", {
        method: "POST",
      })
    ).message,
  changePassword: (current: string, next: string) =>
    send("/admin/auth/change-password", "POST", {
      current_password: current,
      new_password: next,
    }),
  admins: () => get<AdminAccount[]>("/admin/users"),
  addAdmin: (name: string, email: string, roleCode: string) =>
    send("/admin/users", "POST", { name, email, role_code: roleCode }),
  updateAdmin: (
    code: string,
    change: { role_code?: string; is_active?: boolean },
  ) => send(`/admin/users/${encodeURIComponent(code)}`, "PATCH", change),
  sendAdminLink: (code: string) =>
    send(`/admin/users/${encodeURIComponent(code)}/link`, "POST"),
  cities: async () =>
    (await get<{ cities: Option[] }>("/dropdowns", { names: "cities" })).cities,
  /** The Roles editor's rows: every module and what can be allowed in it. */
  permissions: () => get<PermissionModule[]>("/admin/permissions"),
  /** Every role, Admin first. */
  roles: () => get<AdminRole[]>("/admin/roles"),
  /** Takes the role's full list of ticks and answers with the role as saved. */
  saveRolePermissions: async (code: string, permissions: string[]) => {
    const { data } = await change<AdminRole>(
      `/admin/roles/${encodeURIComponent(code)}/permissions`,
      "PUT",
      { permissions },
    );
    if (data === undefined) throw new Error("No data from a role update");
    return data;
  },
  /** The same for venue logins: the venue site's modules, and their roles. */
  venuePermissions: () => get<PermissionModule[]>("/admin/venue-permissions"),
  venueRoles: () => get<VenueRole[]>("/admin/venue-roles"),
  /** Changes every venue at once. */
  saveVenueRolePermissions: async (role: string, permissions: string[]) => {
    const { data } = await change<VenueRole>(
      `/admin/venue-roles/${encodeURIComponent(role)}/permissions`,
      "PUT",
      { permissions },
    );
    if (data === undefined) throw new Error("No data from a venue role update");
    return data;
  },
  areas: (cityId: string) =>
    get<Option[]>("/dropdowns/areas", { city_id: cityId }),
};
