import type { RevenueResponse } from "../types";
import { AVERAGE_BILL, november, novemberWeeks } from "./shared.dummydata";

export const revenueDummyData: RevenueResponse = {
  period: "November 2026",
  month: "November",
  visits: november.visits,
  newVisits: november.newCustomers,
  customers: november.customers,
  averageBill: AVERAGE_BILL,
  totalSales: 410000,
  weeks: novemberWeeks.map(({ label, visits, newVisits }) => ({
    label,
    visits,
    newVisits,
  })),
  rewards: [
    {
      name: "Free Cold Coffee",
      points: 50,
      given: 14,
      cost: 490,
      averageVisits: 6,
    },
    {
      name: "Free Cutting Chai",
      points: 30,
      given: 4,
      cost: 48,
      averageVisits: 4,
    },
  ],
};
