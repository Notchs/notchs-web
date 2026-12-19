import type { VisitKind, VisitRecord } from "../types";

/** What a row in the history was, in the venue's words. */
export function visitKind(visit: VisitRecord): VisitKind {
  if (visit.reward === "claimed") return "Reward claimed";
  if (visit.reward === "given") return "Reward given";
  if (visit.status !== "Verified" && visit.status !== "In review") {
    return "Not counted";
  }
  if (visit.visitNumber == null) return "Verified";
  return visit.visitNumber === 1 ? "New" : "Repeat";
}

/** "+10", "−50" or "0". */
export const signedPoints = (points: number) =>
  points > 0 ? `+${points}` : points < 0 ? `−${Math.abs(points)}` : "0";
