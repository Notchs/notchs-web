"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { mapConfig } from "@/config/map";
import { wasSignedIn } from "@/shared/lib/signed-in";

import { fetchCities, fetchHomeCityId } from "../lib/cities";
import { isLocationBlocked } from "../lib/locate";
import type { City, LngLat } from "../types";

/** Holds the chosen city's slug, and nothing else. */
const STORAGE_KEY = "notchs-city";

/** Give up on the API after this long and open the default city. */
const TIMEOUT_MS = 15_000;

/** Shown until the API's cities arrive, so the server and browser agree. */
const defaultCity: City = {
  id: "",
  slug: mapConfig.city.slug,
  name: mapConfig.city.name,
  center: null,
};

type CityState = {
  /** The live cities. */
  cities: readonly City[];
  /** The city the map shows. */
  city: City;
  /** They picked this city or found it with their location. */
  chosen: boolean;
  /** The right city is known; before this, `city` is only the default. */
  ready: boolean;
  /** Where the visitor is, only while the map shows the city it found. */
  near: LngLat | null;
  /** "Use my location" can work here. */
  canLocate: boolean;
  openCity: (slug: string, near?: LngLat) => void;
  /** They said no: don't offer location again. */
  blockLocation: () => void;
};

const CityContext = createContext<CityState | null>(null);

export function useCity() {
  const state = useContext(CityContext);
  if (!state) throw new Error("useCity must be used inside <CityProvider>.");
  return state;
}

function readSaved() {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function save(slug: string) {
  try {
    window.localStorage.setItem(STORAGE_KEY, slug);
  } catch {
    // Private mode or blocked storage: the choice lasts for this visit.
  }
}

/**
 * Which city the page shows: the one chosen here (now or on an earlier
 * visit), else a signed-in customer's home city, else the default. Opening a
 * city never changes the home city, because the customer's rank depends on it.
 */
export function CityProvider({ children }: { children: ReactNode }) {
  const [cities, setCities] = useState<readonly City[]>([defaultCity]);
  const [choice, setChoice] = useState<string | null>(null);
  const [homeId, setHomeId] = useState<string | null>(null);
  const [near, setNear] = useState<LngLat | null>(null);
  const [blocked, setBlocked] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let live = true;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    const saved = readSaved();
    const askHome = !saved && wasSignedIn();

    Promise.all([
      fetchCities(controller.signal).catch(() => []),
      askHome ? fetchHomeCityId(controller.signal) : null,
      isLocationBlocked(),
    ]).then(([list, home, denied]) => {
      clearTimeout(timer);
      if (!live) return;
      if (list.length > 0) setCities(list);
      setHomeId(home);
      if (denied) setBlocked(true);
      // A city picked while this loaded wins over the saved one.
      setChoice((current) => current ?? saved);
      setReady(true);
    });
    return () => {
      live = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, []);

  const openCity = useCallback((slug: string, at?: LngLat) => {
    setChoice(slug);
    setNear(at ?? null);
    save(slug);
  }, []);
  const blockLocation = useCallback(() => setBlocked(true), []);

  const value = useMemo<CityState>(() => {
    const picked = cities.find((city) => city.slug === choice);
    return {
      cities,
      city:
        picked ??
        cities.find((city) => city.id === homeId) ??
        cities.find((city) => city.slug === defaultCity.slug) ??
        cities[0],
      chosen: Boolean(picked),
      ready,
      near: picked ? near : null,
      canLocate: !blocked && cities.some((city) => city.center),
      openCity,
      blockLocation,
    };
  }, [cities, choice, homeId, near, blocked, ready, openCity, blockLocation]);

  return <CityContext value={value}>{children}</CityContext>;
}
