/** The venue's tile on the Notchs map. The details come from VenueProfile. */
export type ListingResponse = {
  live: boolean;
  photo: { inReview: boolean; approvedOn: string };
  /** "Top 12% cafés". Empty hides it. */
  rankBadge: string;
  /** "312 notches in Nov". Empty hides it. */
  visitsBadge: string;
  /** "Free Cold Coffee at 50 pts". Empty hides it. */
  rewardBadge: string;
  distance: string;
  neighbours: string[];
  period: string;
  stats: { shown: number; taps: number; directions: number; saves: number };
};
