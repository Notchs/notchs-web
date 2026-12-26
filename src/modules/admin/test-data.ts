import type {
  AdminMe,
  AdminVenueDetail,
  AdminVenueRedemptions,
  AdminVenueScans,
} from "./lib/api";

/** For tests only: what the built-in Reviewer can do (notchs-api, migration 0017). */
export const reviewerPermissions = [
  "dashboard.view",
  "venue_applications.view",
  "venues.view",
  "notchs.view",
  "notchs.delete",
  "customers.view",
  "claims.view",
  "claims.edit",
  "rewards.view",
  "rewards.edit",
  "tags.view",
];

/** For tests only: a made-up person, with their role's usual ticks or others. */
export const adminMe = (
  role: AdminMe["role"] = "admin",
  permissions: string[] = role === "admin"
    ? [
        ...reviewerPermissions,
        "venue_applications.edit",
        "venues.edit",
        "customers.edit",
        "customers.delete",
        "redemptions.view",
        "audit_log.view",
      ]
    : reviewerPermissions,
): AdminMe => ({
  id: "1",
  name: "Test Person",
  email: "t@test.example",
  role,
  role_code: role === "admin" ? "ROL-TEST0001" : "ROL-TEST0002",
  role_name: role === "admin" ? "Admin" : "Reviewer",
  permissions,
});

/** For tests only: a made-up venue. */
export const venueDetail: AdminVenueDetail = {
  profile: {
    venue_code: "VEN-TEST0001",
    name: "Test Cafe",
    category: "cafe",
    category_name: "café",
    scan_code: "TESTCAFE",
    status: "paused",
    city: "Testville",
    area_id: "area-1",
    area: "Old Town",
    address: "1 Test Road",
    landmark: null,
    tagline: "Coffee for tests",
    full_description: null,
    menu_url: null,
    website_url: "https://cafe.test.example",
    instagram_handle: "testcafe",
    contact_phone: null,
    amenities: ["Wi-Fi"],
    visible_on_discover: true,
    opening_hours: {
      mon: [
        ["09:00", "13:00"],
        ["17:00", "23:00"],
      ],
      tue: [["10:00", "22:00"]],
      wed: [],
    },
    area_options: [
      { id: "area-1", name: "Old Town" },
      { id: "area-2", name: "New Town" },
    ],
    amenity_options: ["Wi-Fi", "Parking"],
  },
  status_reason: "Renovation",
  joined_at: "2026-12-01T08:00:00Z",
  signed_at: "2026-12-02T08:00:00Z",
  live_at: null,
  closed_at: null,
  latitude: null,
  longitude: null,
  founding_number: 7,
  free_until: "2027-03-01",
  rewards_enabled: false,
  rewards_requested_at: null,
  total_notchs: 1234,
  notchs_last_7_days: 56,
  tags: ["Cosy"],
  menu_items: ["Masala Bun"],
  application_code: "APP-TEST0001",
  counter: null,
  logins: [
    {
      name: "Test Owner",
      email: "owner@test.example",
      phone_last_4: "1234",
      role: "owner",
      status: "active",
      password_set: true,
      last_login_at: null,
      created_at: "2026-12-01T08:00:00Z",
    },
  ],
};

/** For tests only: made-up reward claims. */
export const venueRedemptions: AdminVenueRedemptions = {
  venue_code: "VEN-TEST0001",
  since: "2026-11-27",
  until: "2026-12-26",
  totals: {
    claimed: 9,
    waiting: 1,
    given: 3,
    rejected: 3,
    rejected_by_reason: { stock: 1, person: 2 },
    expired: 2,
    cancelled: 0,
    points_given: 1150,
    cost_rupees_given: 240,
    given_without_cost: 1,
  },
  warnings: [],
};

/** For tests only: made-up scan attempts. */
export const venueScans: AdminVenueScans = {
  venue_code: "VEN-TEST0001",
  range: "7d",
  scan_totals: {
    total_scans: 4,
    verified: 1,
    refused: { already_today: 1, expired_code: 2 },
  },
  scans: [
    {
      received_at: "2026-12-25T10:35:00Z",
      scan_result: "verified",
      notch_number: 1234,
      customer_handle: "test.m4821",
      code: "123456",
      counter_name: "Counter 1",
    },
    {
      received_at: "2026-12-24T18:40:00Z",
      scan_result: "expired_code",
      notch_number: null,
      customer_handle: null,
      code: null,
      counter_name: null,
    },
  ],
};
