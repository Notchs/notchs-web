"use client";

import { useEffect, useMemo, useState } from "react";

import { mapConfig } from "@/config/map";
import { CityBar, useCity, type City } from "@/modules/city";
import { NotchLoader } from "@/shared/components/ui/notch-loader";

import { mapContent, placeMapContent } from "../content";
import { closestFirst, fetchPlaceMap, type PlaceMap } from "../lib/place-data";
import { placeMapStops } from "../lib/map-stops";
import { PulseMap } from "./pulse-map";
import { SectionHeading } from "./section-heading";

/** The browser gives up on the API after this long. */
const TIMEOUT_MS = 15000;

/** Where a city's map opens before it has places; null if nobody has set it. */
const centerOf = (city: City) =>
  city.center ??
  (city.slug === mapConfig.city.slug ? mapConfig.city.center : null);

/** What to say under the heading about the places on the map. */
function describe(map: PlaceMap | null, cityName: string, near: boolean) {
  if (!map || map.places.length === 0) return mapContent.description;
  if (near) return placeMapContent.descriptionNear(cityName);
  return map.showRanks
    ? placeMapContent.description(cityName)
    : placeMapContent.descriptionUnranked(cityName);
}

/**
 * The City Pulse heading, city switcher and map. It shows only the open
 * city's real places (GET /venues/map?city=<slug>), asked for again each time
 * a city opens. The server's copy of the default city's places (`initial`) is
 * in the HTML and stays if that call fails.
 */
export function CityPulseView({ initial }: { initial: PlaceMap | null }) {
  const { city, ready, near } = useCity();
  const { slug } = city;
  const [round, setRound] = useState(0);
  /** The last answer and its city; `map` is null when the call failed. */
  const [answer, setAnswer] = useState<{
    slug: string;
    map: PlaceMap | null;
  }>();

  useEffect(() => {
    if (!ready) return;
    let live = true;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    fetchPlaceMap(slug, controller.signal)
      // Asleep, rate-limited (429), too slow or offline.
      .catch(() => null)
      .then((map) => {
        clearTimeout(timer);
        if (live) setAnswer({ slug, map });
      });
    return () => {
      live = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [ready, slug, round]);

  const fresh = answer?.slug === slug ? answer : undefined;
  const map = fresh?.map ?? (slug === mapConfig.city.slug ? initial : null);
  const stops = useMemo(
    () =>
      map ? placeMapStops(near ? closestFirst(map, near) : map, city.name) : [],
    [map, near, city.name],
  );

  const retry = () => {
    setAnswer(undefined);
    setRound((n) => n + 1);
  };

  return (
    <>
      <SectionHeading
        className="mb-10 reveal"
        kicker={mapContent.kicker}
        title={mapContent.title}
        description={describe(map, city.name, near !== null)}
      />
      <CityBar className="mb-4 lg:mb-6" />
      <PulseMap
        // Another city, or new places, ranks or closures, starts the map afresh.
        key={[
          slug,
          ...stops.map((stop) => `${stop.key}:${stop.tag}:${stop.isOpen}`),
        ].join("|")}
        stops={stops}
        center={centerOf(city)}
        mapAlt={placeMapContent.mapAlt(city.name)}
        notice={
          map ? (
            <p role="status" className="font-display text-xl font-extrabold">
              {mapContent.empty}
            </p>
          ) : fresh ? (
            <div role="alert" className="flex flex-col items-center gap-1">
              <p className="font-semibold">{mapContent.failed}</p>
              <button
                type="button"
                onClick={retry}
                className="min-h-11 cursor-pointer font-semibold underline underline-offset-[3px]"
              >
                {mapContent.retry}
              </button>
            </div>
          ) : (
            <NotchLoader size="sm" label={mapContent.loading} />
          )
        }
      />
    </>
  );
}
