"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { mapConfig } from "@/config/map";
import { venueRoutes } from "@/config/routes";
import { MapMarker } from "@/shared/components/map/map-marker";
import { useMapView } from "@/shared/components/map/use-map-view";
import { cn } from "@/shared/lib/cn";
import {
  AttributionControl,
  LngLatBounds,
  Map as MapLibreMap,
} from "@/shared/lib/maplibre";

import { content } from "../../content";
import type { CityVenue } from "../../types";
import { ButtonLink } from "@/shared/components/dashboard/button";
import { Icon } from "@/shared/components/dashboard/icon";
import { venueShade } from "./venue-thumb";

const copy = content.discover;

/** Pins closer than this on screen (px) join a cluster. */
const CLUSTER_GAP = { x: 96, y: 34 };
/** From this zoom on every pin stands alone, so a cluster tap always splits it. */
const CLUSTER_UNTIL_ZOOM = 16;
/** How close "Centre on my venue" and list picks zoom in. */
const FOCUS_ZOOM = 15;
/** Room above a pin for its card (px). */
const POPUP_ROOM = 270;

type LngLat = [number, number];
type Group = { key: string; venues: CityVenue[]; at: LngLat };

const lngLat = (venue: CityVenue): LngLat => [venue.longitude, venue.latitude];

/**
 * Pins that would overlap on screen at the current view join one cluster.
 * Your venue and the selected one always stand alone.
 */
function groupVenues(
  map: MapLibreMap,
  venues: CityVenue[],
  selectedId: string | null,
): Group[] {
  const clustering = map.getZoom() < CLUSTER_UNTIL_ZOOM;
  const groups: { venues: CityVenue[]; x: number; y: number }[] = [];
  for (const venue of venues) {
    const point = map.project(lngLat(venue));
    const standsAlone = !clustering || venue.isMine || venue.id === selectedId;
    const group = standsAlone
      ? undefined
      : groups.find(
          ({ venues: [first], x, y }) =>
            !first.isMine &&
            first.id !== selectedId &&
            Math.abs(x - point.x) < CLUSTER_GAP.x &&
            Math.abs(y - point.y) < CLUSTER_GAP.y,
        );
    if (group) group.venues.push(venue);
    else groups.push({ venues: [venue], x: point.x, y: point.y });
  }
  return groups.map(({ venues: members }) => {
    const average = (read: (venue: CityVenue) => number) =>
      members.reduce((total, venue) => total + read(venue), 0) / members.length;
    return {
      key: members.length > 1 ? `cluster-${members[0].id}` : members[0].id,
      venues: members,
      at: [average((v) => v.longitude), average((v) => v.latitude)],
    };
  });
}

/**
 * Room for pin labels, which sit above and either side of their point;
 * smaller on a phone so the venues don't end up tiny.
 */
function fitPadding(map: MapLibreMap) {
  const { clientWidth: width, clientHeight: height } = map.getContainer();
  const side = Math.min(80, width * 0.12);
  return {
    top: Math.min(96, height * 0.2),
    bottom: 40,
    left: side,
    right: side,
  };
}

function boundsOf(venues: CityVenue[]) {
  return venues.reduce(
    (bounds, venue) => bounds.extend(lngLat(venue)),
    new LngLatBounds(lngLat(venues[0]), lngLat(venues[0])),
  );
}

export function CityMap({
  venues,
  myVenueId,
  selected,
  selectedId,
  hoveredId,
  onSelect,
  onFail,
}: {
  venues: CityVenue[];
  myVenueId: string;
  selected: CityVenue | undefined;
  selectedId: string | null;
  hoveredId: string | null;
  onSelect: (id: string | null) => void;
  /** The map couldn't start (no WebGL, or the tiles didn't load). */
  onFail: () => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<MapLibreMap | null>(null);
  const view = useMapView(map);

  // The first venues decide the opening view; later filtering keeps it.
  const firstVenues = useRef(venues);
  const failed = useRef(onFail);
  useEffect(() => {
    failed.current = onFail;
  }, [onFail]);

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    let instance: MapLibreMap;
    try {
      instance = new MapLibreMap({
        container: element,
        style: mapConfig.style,
        center: mapConfig.city.center,
        zoom: mapConfig.city.zoom,
        minZoom: mapConfig.minZoom,
        maxZoom: mapConfig.maxZoom,
        attributionControl: false,
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        locale: { "Map.Title": copy.mapLabel },
      });
    } catch {
      // No WebGL in this browser.
      failed.current();
      return;
    }
    instance.touchZoomRotate.disableRotation();
    instance.keyboard.disableRotation();
    instance.addControl(
      new AttributionControl({ compact: true }),
      "bottom-right",
    );

    // A tile that fails is fine; a map whose style never loads is not.
    let styleLoaded = false;
    instance.once("style.load", () => {
      styleLoaded = true;
    });
    instance.on("error", () => {
      if (!styleLoaded) failed.current();
    });
    instance.once("load", () => {
      const start = firstVenues.current;
      if (start.length) {
        instance.fitBounds(boundsOf(start), {
          padding: fitPadding(instance),
          maxZoom: FOCUS_ZOOM - 1,
          duration: 0,
        });
      }
      setMap(instance);
    });
    return () => instance.remove();
  }, []);

  // A picked venue moves low enough that its card fits above it.
  useEffect(() => {
    if (!map || !selected) return;
    const at = lngLat(selected);
    const { x, y } = map.project(at);
    const { clientWidth: width, clientHeight: height } = map.getContainer();
    const inClearView =
      x > 140 && x < width - 140 && y > POPUP_ROOM && y < height - 24;
    if (!inClearView) map.easeTo({ center: at, offset: [0, height / 4] });
  }, [map, selected]);

  const groups = useMemo(
    () => (map && view ? groupVenues(map, venues, selectedId) : []),
    [map, view, venues, selectedId],
  );

  const zoom = map && view ? map.getZoom() : 0;

  const control =
    "grid size-10 cursor-pointer place-items-center rounded-[10px] bg-card shadow-[0_2px_8px_-2px_rgb(15_15_20/0.25)] hover:bg-block disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="relative size-full overflow-hidden">
      <div className="absolute inset-0">
        {/* Inline, to beat MapLibre's own font rule, so pins keep the
            dashboard's type. */}
        <div
          ref={container}
          className="size-full"
          style={{ font: "inherit" }}
        />
      </div>

      {!map && (
        <span className="absolute inset-0 grid place-items-center text-sm text-muted">
          {copy.mapLoading}
        </span>
      )}

      {map &&
        groups.map((group) => {
          if (group.venues.length > 1) {
            const hasCafe = group.venues.some(
              (venue) => venue.category === "Cafe",
            );
            return (
              <MapMarker key={group.key} map={map} at={group.at} raised={false}>
                <button
                  type="button"
                  aria-label={copy.clusterLabel(group.venues.length)}
                  onClick={() =>
                    map.fitBounds(boundsOf(group.venues), {
                      padding: fitPadding(map),
                      maxZoom: CLUSTER_UNTIL_ZOOM,
                    })
                  }
                  className={cn(
                    "grid size-8.5 cursor-pointer place-items-center rounded-full bg-graphite text-xs font-semibold text-paper shadow-[0_4px_12px_-4px_rgb(15_15_20/0.45)]",
                    hasCafe && "shadow-[0_0_0_3px_var(--volt)]",
                  )}
                >
                  {group.venues.length}
                </button>
              </MapMarker>
            );
          }
          const [venue] = group.venues;
          const isSelected = venue.id === selectedId;
          const isHovered = venue.id === hoveredId;
          return (
            <MapMarker
              key={group.key}
              map={map}
              at={group.at}
              anchor="center"
              raised={venue.isMine || isSelected || isHovered}
            >
              <button
                type="button"
                aria-label={
                  venue.isMine ? copy.pinYours(venue.name) : venue.name
                }
                aria-pressed={isSelected}
                onClick={() => onSelect(isSelected ? null : venue.id)}
                className={cn(
                  "relative block size-3 cursor-pointer rounded-full bg-card shadow-[0_0_0_2px_var(--ink)] transition-transform duration-150 ease-(--ease-notch) hover:scale-135 focus-visible:shadow-[0_0_0_2px_var(--ink),0_0_0_5px_white] focus-visible:outline-none",
                  venue.category === "Cafe" && "bg-volt",
                  venue.isMine && "bg-ink shadow-[0_0_0_3px_var(--volt)]",
                  (isSelected || isHovered) && "scale-135",
                )}
              >
                {venue.isMine && !isSelected && (
                  <b className="absolute bottom-[calc(100%+8px)] left-1/2 flex -translate-x-1/2 items-center gap-1.25 rounded-[10px] bg-ink px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-paper shadow-[0_6px_16px_-6px_rgb(15_15_20/0.45)]">
                    <Icon name="star" size={11} />
                    {venue.name}
                  </b>
                )}
              </button>
            </MapMarker>
          );
        })}

      {map && selected && (
        <MapMarker
          key={`card-${selected.id}`}
          map={map}
          at={lngLat(selected)}
          offset={[0, -16]}
          raised
        >
          <div
            role="dialog"
            aria-label={selected.name}
            className="w-62.5 animate-pop overflow-hidden rounded-2xl bg-card text-left shadow-[0_24px_48px_-16px_rgb(15_15_20/0.45)]"
          >
            <div
              style={{ background: venueShade(selected.category) }}
              className="relative grid h-27.5 place-items-center text-white/90"
            >
              <span className="absolute top-2.5 left-2.5 rounded-full bg-card px-2.25 py-1 text-[11px] font-semibold text-ink">
                {selected.isMine
                  ? copy.yourVenue
                  : copy.categoryNames[selected.category]}
              </span>
              <button
                type="button"
                aria-label={copy.closePreview}
                onClick={() => onSelect(null)}
                className="absolute top-2 right-2 grid size-7 cursor-pointer place-items-center rounded-full bg-ink/35 text-white focus-visible:shadow-[0_0_0_2px_white] focus-visible:outline-none"
              >
                <Icon name="x" size={14} />
              </button>
              <b className="font-display text-[40px]">{selected.name[0]}</b>
            </div>
            <div className="flex flex-col gap-1 px-4 pt-3.5 pb-4">
              <b className="text-[17px] leading-tight">{selected.name}</b>
              <span className="text-[13px] text-muted">
                {selected.rank != null && (
                  <b className="text-ink">
                    {copy.rankIn(
                      selected.rank,
                      (
                        copy.rankingCategories.find(
                          (item) => item.value === selected.category,
                        )?.label ?? ""
                      ).toLowerCase(),
                    )}
                  </b>
                )}
                {selected.rank != null && " · "}
                {copy.categoryNames[selected.category]} ·{" "}
                {"₹".repeat(selected.priceLevel)}
              </span>
              <span className="mb-2 text-xs text-muted">
                {selected.area} ·{" "}
                {selected.isMine
                  ? copy.cityName
                  : copy.fromYou(selected.distanceKm)}
              </span>
              {selected.isMine ? (
                <ButtonLink
                  variant="dark"
                  full
                  iconRight="arrowR"
                  href={venueRoutes.content}
                >
                  {copy.editPage}
                </ButtonLink>
              ) : (
                <span className="text-xs text-muted">{copy.pinNoteOther}</span>
              )}
            </div>
          </div>
        </MapMarker>
      )}

      <div className="absolute top-3 right-3 z-3 flex flex-col gap-1.5">
        <button
          type="button"
          aria-label={copy.zoomIn}
          disabled={!map || zoom >= mapConfig.maxZoom}
          onClick={() => map?.zoomIn()}
          className={control}
        >
          <Icon name="plus" size={18} />
        </button>
        <button
          type="button"
          aria-label={copy.zoomOut}
          disabled={!map || zoom <= mapConfig.minZoom}
          onClick={() => map?.zoomOut()}
          className={control}
        >
          <Icon name="minus" size={18} />
        </button>
        <button
          type="button"
          aria-label={copy.centre}
          disabled={!map}
          onClick={() => {
            const mine = venues.find((venue) => venue.id === myVenueId);
            if (mine) map?.flyTo({ center: lngLat(mine), zoom: FOCUS_ZOOM });
            onSelect(myVenueId);
          }}
          className={control}
        >
          <Icon name="target" size={18} />
        </button>
      </div>

      <span className="absolute bottom-2 left-2.5 z-3 rounded bg-white/75 px-1.5 py-0.5 font-mono text-[10px] text-muted uppercase">
        {copy.mapAttribution}
      </span>
    </div>
  );
}
