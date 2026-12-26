"use client";

import { useCallback } from "react";

import { venueData } from "../services/venue-data.service";
import { useCan } from "./use-can";
import { useDateRange } from "./use-date-range";
import { useVenueQuery } from "./use-venue-query";

/** One hook per screen: pages never touch the service directly. */
export function useOverview() {
  const { range } = useDateRange();
  return useVenueQuery(
    useCallback(() => venueData.getOverview(range), [range]),
  );
}

export function useVisits() {
  const { range } = useDateRange();
  return useVenueQuery(useCallback(() => venueData.getVisits(range), [range]));
}

export const useNotchCard = () => useVenueQuery(venueData.getNotchCard);
export const useFoundingVenue = () => useVenueQuery(venueData.getFoundingVenue);

export function useAnalytics() {
  const { range } = useDateRange();
  return useVenueQuery(
    useCallback(() => venueData.getAnalytics(range), [range]),
  );
}

export const useRevenue = () => useVenueQuery(venueData.getRevenue);

export function useDiscover() {
  const { range } = useDateRange();
  return useVenueQuery(
    useCallback(() => venueData.getDiscover(range), [range]),
  );
}

export const useRewards = () => useVenueQuery(venueData.getRewards);
export const useRedemptions = () => useVenueQuery(venueData.getRedemptions);
export const useComplaints = () => useVenueQuery(venueData.getComplaints);

export function useCounter() {
  const withNumbers = useCan()("insights", "view");
  return useVenueQuery(
    useCallback(() => venueData.getCounter(withNumbers), [withNumbers]),
  );
}

export const useTeam = () => useVenueQuery(venueData.getTeam);
/** Asks for nothing when the login can't see billing. */
export function useBilling() {
  const canView = useCan()("billing", "view");
  return useVenueQuery(canView ? venueData.getBilling : null);
}

export const useSettings = () => useVenueQuery(venueData.getSettings);
