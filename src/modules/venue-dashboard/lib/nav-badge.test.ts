import { describe, expect, it } from "vitest";

import { venueRoutes } from "@/config/routes";

import type { SessionResponse, VenueAccount } from "../types";
import { navBadge } from "./nav-badge";

const session = (
  waitingCodes: number,
  account?: VenueAccount,
): SessionResponse => ({
  session: {
    venueName: "Test Cafe",
    venueInitial: "T",
    area: "",
    city: "",
    memberName: "Test Owner",
    memberRole: "Owner",
    memberEmail: "owner@test.example",
    firstName: "Test",
  },
  account,
  waitingCodes,
  notifications: [],
  ranges: [],
});

const account = (active: boolean): VenueAccount => ({
  active,
  trial: null,
  soFar: { visits: 0, sales: 0 },
  hasNewCard: false,
});

describe("navBadge on Verify", () => {
  it("shows waiting codes even before the API sends the account", () => {
    expect(navBadge(venueRoutes.verify, session(1))).toMatchObject({
      text: "1",
      loud: true,
    });
  });

  it("shows nothing when no code is waiting", () => {
    expect(navBadge(venueRoutes.verify, session(0))).toBeNull();
  });

  it("hides the count while Notchs is off at the venue", () => {
    expect(navBadge(venueRoutes.verify, session(2, account(false)))).toBeNull();
  });

  it("leaves other items alone without an account", () => {
    expect(navBadge(venueRoutes.billing, session(3))).toBeNull();
  });
});
