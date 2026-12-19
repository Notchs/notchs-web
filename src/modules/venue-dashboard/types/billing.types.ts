import type { VenueTrial } from "./common.types";
import type { CityStanding } from "./overview.types";

export type BillingState = "free" | "paying" | "failed";

export type Invoice = {
  id: string;
  period: string;
  verifiedVisits: number;
  amountLabel: string;
};

/** The founding discount: the first places of each kind (team decision). */
export type FoundingPlace = {
  /** This place's number within its kind, or null if the spots were gone. */
  number: number | null;
  spots: number;
  spotsLeft: number;
  discountPercent: number;
  /** "café", "turf or gym"... */
  niche: string;
};

/** What happens after the trial. "stop" switches Notchs off then. */
export type PlanChoice = "pro" | "perCustomer" | "pause" | "stop";

/** What Notchs brought the venue since it joined. */
export type VenueSoFar = {
  visits: number;
  visitsByMonth: string;
  customers: number;
  cameBack: number;
  sales: number;
  averageBill: number;
  guestsWithPoints: number;
  pointsHeld: number;
  standing: CityStanding;
  previousRank: number;
  paid: number;
  rewardsCost: number;
};

/** The choice of plans, while the trial runs or once Notchs is off. */
export type PlanOffer = {
  trial: VenueTrial;
  soFar: VenueSoFar;
  chosen: PlanChoice | null;
  /** Prices stay out of this public repo; the API supplies them. */
  perCustomerPriceLabel: string;
  proPriceLabel: string;
};

export type BillingResponse = {
  /** Missing until the API sends it; the free months show on their own then. */
  offer?: PlanOffer;
  state: BillingState;
  /** Empty when the free months have no end date yet. */
  freeUntil: string;
  freeMonths: number;
  founding: FoundingPlace | null;
  visitsThisCycle: number;
  /** Prices stay out of this public repo; the API supplies the real one. */
  priceLabel: string;
  autopayHandle: string;
  nextCharge: string;
  failedOn: string;
  invoices: Invoice[];
};
