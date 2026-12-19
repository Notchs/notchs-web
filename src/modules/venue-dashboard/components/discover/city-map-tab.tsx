"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";

import { cn } from "@/shared/lib/cn";

import { content } from "../../content";
import type { CityVenue, DiscoverResponse, VenueCategory } from "../../types";
import { Button } from "@/shared/components/dashboard/button";
import { Card } from "@/shared/components/dashboard/card";
import {
  Chip,
  FilterSelect,
  SearchField,
} from "@/shared/components/dashboard/controls";
import { Icon } from "@/shared/components/dashboard/icon";
import { VenueThumb } from "./venue-thumb";

const copy = content.discover;

/** MapLibre is large and browser-only: load it only when the map shows. */
const CityMap = dynamic(() => import("./city-map").then((m) => m.CityMap), {
  ssr: false,
  loading: () => (
    <div className="grid size-full place-items-center text-sm text-muted">
      {copy.mapLoading}
    </div>
  ),
});

type SortMode = (typeof copy.sortOptions)[number]["value"];
type CategoryFilter = VenueCategory | "all";

const categoryFilters: readonly { value: CategoryFilter; label: string }[] = [
  { value: "all", label: copy.allCategories },
  ...copy.rankingCategories.map((item) => ({
    value: item.value as VenueCategory,
    label: item.label,
  })),
];

function filterVenues(
  venues: CityVenue[],
  search: string,
  category: CategoryFilter,
  sort: SortMode,
) {
  const term = search.trim().toLowerCase();
  const compare: Record<SortMode, (a: CityVenue, b: CityVenue) => number> = {
    rank: (a, b) => (a.rank ?? 99) - (b.rank ?? 99),
    distance: (a, b) => a.distanceKm - b.distanceKm,
    name: (a, b) => a.name.localeCompare(b.name),
  };
  return venues
    .filter(
      (venue) =>
        (!term || `${venue.name} ${venue.area}`.toLowerCase().includes(term)) &&
        (category === "all" || venue.category === category),
    )
    .sort((a, b) => compare[sort](a, b) || a.distanceKm - b.distanceKm);
}

/** One panel: the places on the left, the map on the right (map on top on phones). */
export function CityMapTab({
  data,
  onRetry,
}: {
  data: DiscoverResponse;
  onRetry: () => void;
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [sort, setSort] = useState<SortMode>("rank");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [mapFailed, setMapFailed] = useState(false);
  /** Changes on Retry, so a failed map starts again from scratch. */
  const [mapAttempt, setMapAttempt] = useState(0);

  const list = useMemo(
    () => filterVenues(data.venues, search, category, sort),
    [data.venues, search, category, sort],
  );
  const selected = list.find((venue) => venue.id === selectedId);
  const filteredOut = data.venues.length - list.length;

  const reset = () => {
    setSearch("");
    setCategory("all");
    setSelectedId(null);
  };
  const retryMap = () => {
    setMapFailed(false);
    setMapAttempt((attempt) => attempt + 1);
    onRetry();
  };

  const showMapError = !data.mapAvailable || mapFailed;

  return (
    <>
      <div className="flex flex-wrap items-center gap-2.5">
        <SearchField
          label={copy.search}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="max-w-80 flex-[1_1_220px]"
        />
        <div
          role="group"
          aria-label={copy.categoriesLabel}
          className="flex max-w-full gap-1.5 overflow-x-auto p-0.5"
        >
          {categoryFilters.map((item) => (
            <Chip
              key={item.value}
              selected={category === item.value}
              onClick={() => {
                setCategory(item.value);
                setSelectedId(null);
              }}
              className="flex-none"
            >
              {item.label}
            </Chip>
          ))}
        </div>
        <FilterSelect
          label={copy.sortLabel}
          value={sort}
          onChange={(event) => setSort(event.target.value as SortMode)}
          options={copy.sortOptions}
          className="ml-auto h-10 text-sm"
        />
      </div>

      <div className="grid overflow-hidden rounded-[18px] border border-line bg-card shadow-[0_18px_40px_-28px_rgb(15_15_20/0.35)] lg:h-[min(640px,calc(100dvh-230px))] lg:min-h-115 lg:grid-cols-[minmax(280px,380px)_minmax(0,1fr)]">
        <section
          aria-label={copy.listLabel}
          className="flex min-h-0 flex-col border-t border-line lg:border-t-0 lg:border-r"
        >
          <p className="m-0 border-b border-line px-4.5 py-3.5 text-xs text-muted">
            {copy.listHead(list.length, filteredOut)}
          </p>
          <div className="max-h-105 flex-1 overflow-y-auto lg:max-h-none">
            {list.length ? (
              list.map((venue) => (
                <button
                  key={venue.id}
                  type="button"
                  aria-pressed={venue.id === selectedId}
                  onClick={() => setSelectedId(venue.id)}
                  onPointerEnter={() => setHoveredId(venue.id)}
                  onPointerLeave={() => setHoveredId(null)}
                  className={cn(
                    "flex w-full cursor-pointer items-center gap-3.5 border-b border-line px-4.5 py-3.5 text-left transition-colors duration-150 hover:bg-ink/5 focus-visible:shadow-[inset_0_0_0_2px_var(--ink)] focus-visible:outline-none",
                    venue.id === selectedId && "bg-block hover:bg-block",
                  )}
                >
                  <VenueThumb venue={venue} />
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <b className="truncate text-[15px]">
                      {venue.name}
                      {venue.isMine && copy.you}
                    </b>
                    <span className="truncate text-[13px] text-muted">
                      {copy.categoryNames[venue.category]} · {venue.area}
                    </span>
                  </span>
                  <span className="flex flex-none flex-col items-end gap-1.5">
                    <b className="text-[15px]">
                      {venue.rank
                        ? `#${venue.rank}`
                        : venue.isMine
                          ? ""
                          : copy.km(venue.distanceKm)}
                    </b>
                    <span className="rounded-full bg-block px-2.25 py-0.75 text-[11px] text-muted">
                      {venue.rank
                        ? copy.ranked
                        : copy.categoryNames[venue.category]}
                    </span>
                  </span>
                </button>
              ))
            ) : (
              <div className="flex flex-col items-start gap-2 px-4 py-6">
                <b>{copy.noMatchTitle}</b>
                <Button size="sm" onClick={reset}>
                  {copy.clearSearch}
                </Button>
              </div>
            )}
          </div>
        </section>

        <div className="relative order-first h-95 min-w-0 overflow-hidden bg-[#e9e6db] lg:order-none lg:h-auto">
          {showMapError ? (
            <div className="grid size-full place-items-center p-4">
              <Card className="max-w-90 p-6">
                <Icon name="map" size={28} />
                <b className="text-[17px]">{copy.mapErrorTitle}</b>
                <span className="text-sm text-muted">{copy.mapErrorBody}</span>
                <div>
                  <Button
                    variant="dark"
                    size="sm"
                    icon="refresh"
                    onClick={retryMap}
                  >
                    {content.common.retry}
                  </Button>
                </div>
              </Card>
            </div>
          ) : (
            <CityMap
              key={mapAttempt}
              venues={list}
              myVenueId={data.myVenueId}
              selected={selected}
              selectedId={selectedId}
              hoveredId={hoveredId}
              onSelect={setSelectedId}
              onFail={() => setMapFailed(true)}
            />
          )}
        </div>
      </div>
    </>
  );
}
