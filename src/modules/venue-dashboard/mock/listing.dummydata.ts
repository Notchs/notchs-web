import type { ListingResponse } from "../types";
import { discoveryByRange, november, standing } from "./shared.dummydata";

export const listingDummyData: ListingResponse = {
  live: true,
  photo: { inReview: false, approvedOn: "2 Dec" },
  rankBadge: `Top ${standing.topPercent}% ${standing.category}`,
  visitsBadge: `${november.visits} notches in Nov`,
  rewardBadge: "Free Cold Coffee at 50 pts",
  distance: "0.6 km",
  neighbours: ["Brew Lane", "Chai Adda", "Paper Plane"],
  period: "November",
  stats: {
    shown: discoveryByRange.month.seen,
    taps: 2560,
    directions: discoveryByRange.month.directions,
    saves: discoveryByRange.month.saves,
  },
};
