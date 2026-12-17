import type { CohortRow } from "./customer.types";
import type {
  ActivitySeries,
  DiscoveryStats,
  WeeklyPoint,
} from "./overview.types";

export type HeatmapCell = { day: string; hour: number; visits: number };

export type AnalyticsResponse = {
  activity: ActivitySeries;
  busiestDay: { label: string; averageVisits: number };
  busiestHours: { label: string; unit: string; note: string };
  hours: number[];
  days: string[];
  heatmap: HeatmapCell[];
  retention: {
    backWithin7Days: number;
    backWithin30Days: number;
    medianGapDays: number;
  };
  cohorts: CohortRow[];
  returningWeekly: WeeklyPoint[];
  discovery: DiscoveryStats;
};

export type RevenueWeek = { label: string; visits: number; newVisits: number };

export type RevenueReward = {
  name: string;
  points: number;
  given: number;
  /** For all of them, at the venue's own cost. */
  cost: number;
  averageVisits: number;
};

/**
 * Notchs verifies visits, not bills. Sales are the verified visits times the
 * average bill the venue enters, and every screen calls them an estimate.
 */
export type RevenueResponse = {
  /** "November 2026" */
  period: string;
  month: string;
  visits: number;
  newVisits: number;
  customers: number;
  /** Both typed in by the venue; null until then. */
  averageBill: number | null;
  totalSales: number | null;
  weeks: RevenueWeek[];
  rewards: RevenueReward[];
};
