import type { BillingResponse } from "../types";
import {
  AVERAGE_BILL,
  GUESTS_WITH_POINTS,
  november,
  POINTS_HELD,
  soFar,
  soFarVisits,
  standing,
  trial,
} from "./shared.dummydata";

export const billingDummyData: BillingResponse = {
  state: "free",
  offer: {
    trial,
    soFar: {
      visits: soFarVisits,
      visitsByMonth: `${soFar.october} Oct · ${soFar.november} Nov · ${soFar.december} Dec so far`,
      customers: 402,
      cameBack: 163,
      sales: soFarVisits * AVERAGE_BILL,
      averageBill: AVERAGE_BILL,
      guestsWithPoints: GUESTS_WITH_POINTS,
      pointsHeld: POINTS_HELD,
      standing,
      previousRank: 9,
      paid: 0,
      rewardsCost: november.rewardsCost,
    },
    chosen: null,
    proPriceLabel: "Example price",
    perCustomerPriceLabel: "Example price",
  },
  freeUntil: trial.endsOnLong,
  freeMonths: 3,
  founding: {
    number: 7,
    spots: 100,
    spotsLeft: 93,
    discountPercent: 25,
    niche: "café",
  },
  visitsThisCycle: november.visits,
  priceLabel: "Example price",
  autopayHandle: "example@upi",
  nextCharge: "14 Mar 2027",
  failedOn: "14 Feb",
  invoices: [
    {
      id: "NX-2026-0007",
      period: "14 Jan – 13 Feb",
      verifiedVisits: 1204,
      amountLabel: "Example amount",
    },
  ],
};
