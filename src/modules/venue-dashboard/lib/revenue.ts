import type { RevenueResponse } from "../types";

/**
 * Every estimate on Revenue: verified visits times the average bill the venue
 * typed in. Null until it has typed one.
 */
export function estimateRevenue(
  data: RevenueResponse,
  averageBill: number | null,
  totalSales: number | null,
) {
  if (!averageBill) return null;
  const sales = data.visits * averageBill;
  const rewardsCost = data.rewards.reduce((all, row) => all + row.cost, 0);
  return {
    sales,
    fromNew: data.newVisits * averageBill,
    fromRepeat: (data.visits - data.newVisits) * averageBill,
    perCustomer: data.customers ? sales / data.customers : null,
    perRewardRupee: rewardsCost ? sales / rewardsCost : null,
    sharePercent: totalSales ? Math.round((100 * sales) / totalSales) : null,
  };
}
