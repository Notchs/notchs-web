import type { Customer, RevenueResponse, VisitRecord } from "../types";
import { downloadCsv } from "./browser-actions";

/** Exports only ever hold pseudonymous guest IDs. */
export function exportCustomersCsv(customers: Customer[]) {
  downloadCsv("notchs-guests.csv", [
    ["Guest", "Segment", "Visits", "First visit", "Last visit", "Avg gap days"],
    ...customers.map((row) => [
      row.id,
      row.segment,
      row.totalVisits,
      row.firstVisitAt,
      row.lastVisitAt,
      row.averageGapDays ?? "",
    ]),
  ]);
}

export function exportVisitsCsv(visits: VisitRecord[]) {
  downloadCsv("notchs-visits.csv", [
    ["Received", "Notch", "Status", "Guest", "Detail", "Code", "Reference"],
    ...visits.map((row) => [
      row.receivedAt,
      row.notchNumber ?? "",
      row.status,
      row.guestId,
      row.detail,
      row.code,
      row.reference,
    ]),
  ]);
}

/** The weekly estimates and the rewards, as on the Revenue page. */
export function exportRevenueCsv(data: RevenueResponse, averageBill: number) {
  downloadCsv("notchs-revenue.csv", [
    ["Estimated from verified visits and your average bill", data.period],
    ["Average bill", averageBill],
    [],
    ["Week", "Visits", "New visits", "Estimated sales"],
    ...data.weeks.map((week) => [
      week.label,
      week.visits,
      week.newVisits,
      week.visits * averageBill,
    ]),
    [],
    ["Reward", "Points", "Given", "Your cost", "Average visits before"],
    ...data.rewards.map((row) => [
      row.name,
      row.points,
      row.given,
      row.cost,
      row.averageVisits,
    ]),
  ]);
}
