"use client";

import { useState } from "react";

import { routes } from "@/config/routes";
import { Badge, Meter } from "@/shared/components/dashboard/badges";
import { ButtonLink } from "@/shared/components/dashboard/button";
import { Card } from "@/shared/components/dashboard/card";
import { Chip, SegmentedTabs } from "@/shared/components/dashboard/controls";
import { DashLink } from "@/shared/components/dashboard/link";

import { dashboardContent } from "../../content";
import {
  examplePlaces,
  exampleTimeline,
  placeXp,
  type PlaceKind,
} from "../../mock/dashboard.dummydata";
import { placeHref } from "./home-screen";
import { PassportPage } from "./passport-page";
import { kindColour, PlaceThumb } from "./place-thumb";
import { useStanding } from "./use-standing";

const copy = dashboardContent.notchs;
const { units, kinds } = dashboardContent;

type View = keyof typeof copy.views;
type KindFilter = "all" | PlaceKind;

const viewOptions = (Object.keys(copy.views) as View[]).map((value) => ({
  value,
  label: copy.views[value],
}));

export function NotchsScreen() {
  const [view, setView] = useState<View>("places");
  const { totals } = useStanding();

  return (
    <PassportPage
      title={dashboardContent.titles.notchs}
      example
      actions={
        <span className="max-sm:hidden">
          <ButtonLink href={routes.passportClaim} size="sm" icon="camera">
            {dashboardContent.titles.claim}
          </ButtonLink>
        </span>
      }
    >
      <p className="-mt-1 text-[15px] text-muted sm:-mt-2">
        {copy.summary(totals.notchs, totals.places, totals.xp)}
      </p>
      <SegmentedTabs
        label={copy.viewLabel}
        options={viewOptions}
        value={view}
        onChange={setView}
      />
      {view === "places" && <Places />}
      {view === "timeline" && <Timeline />}
      {view === "areas" && <Areas />}
    </PassportPage>
  );
}

function Places() {
  const [kind, setKind] = useState<KindFilter>("all");
  const shown = examplePlaces.filter(
    (place) => kind === "all" || place.kind === kind,
  );
  const filters: KindFilter[] = ["all", "cafe", "turf", "event"];

  return (
    <>
      <div
        role="group"
        aria-label={copy.kindLabel}
        className="flex flex-wrap gap-2"
      >
        {filters.map((value) => (
          <Chip
            key={value}
            selected={kind === value}
            onClick={() => setKind(value)}
          >
            <span
              aria-hidden="true"
              className="size-2 rounded-full"
              style={{
                backgroundColor:
                  value === "all" ? "var(--volt)" : kindColour[value],
              }}
            />
            {kinds[value]}
          </Chip>
        ))}
      </div>
      <ul className="m-0 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 wide:grid-cols-3">
        {shown.map((place) => (
          <li key={place.id}>
            <DashLink
              href={placeHref(place.id)}
              className="flex h-full flex-col gap-3 rounded-[10px] border border-line bg-card p-4 transition-shadow duration-150 hover:shadow-[inset_0_0_0_1.5px_var(--ink)]"
            >
              <span className="flex items-center gap-3">
                <PlaceThumb name={place.name} kind={place.kind} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <b className="truncate text-base">{place.name}</b>
                  <span className="truncate text-[13px] text-muted">
                    {place.area}
                  </span>
                </span>
                <Badge tone={place.visits >= 5 ? "volt" : "soft"}>
                  {units.visits(place.visits)}
                </Badge>
              </span>
              <span className="flex items-center justify-between gap-2 font-mono text-xs">
                <span>{copy.pointsHere(place.points)}</span>
                <span className="text-muted">
                  {dashboardContent.rank.xp(placeXp(place.visits))}
                </span>
              </span>
              {place.off && (
                <Badge tone="line" className="self-start">
                  {copy.off}
                </Badge>
              )}
            </DashLink>
          </li>
        ))}
      </ul>
    </>
  );
}

function Timeline() {
  return (
    <Card className="gap-0 p-2 sm:p-3">
      <ol className="m-0 flex list-none flex-col p-0">
        {exampleTimeline.map((notch) => {
          const place = examplePlaces.find((item) => item.id === notch.placeId);
          if (!place) return null;
          return (
            <li key={notch.no} className="border-b border-line last:border-b-0">
              <DashLink
                href={placeHref(place.id)}
                className="flex min-h-16 items-center gap-3 rounded-[10px] px-2 py-2 hover:bg-ink/5"
              >
                <PlaceThumb name={place.name} kind={place.kind} size="sm" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <b className="truncate text-[15px]">{place.name}</b>
                  <span className="truncate text-[13px] text-muted">
                    {notch.when} · {notch.visit}
                  </span>
                </span>
                <span className="flex flex-col items-end font-mono text-xs">
                  <b className="font-normal">{units.notchNo(notch.no)}</b>
                  <span className="text-muted">
                    {units.plusPts(10)} · {units.plusXp(notch.xp)}
                  </span>
                </span>
              </DashLink>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

function Areas() {
  const areas = Object.values(
    examplePlaces.reduce<
      Record<string, { name: string; notchs: number; places: number }>
    >((all, place) => {
      const area = (all[place.area] ??= {
        name: place.area,
        notchs: 0,
        places: 0,
      });
      area.notchs += place.visits;
      area.places += 1;
      return all;
    }, {}),
  ).sort((a, b) => b.notchs - a.notchs);
  const most = areas[0]?.notchs ?? 1;

  return (
    <Card className="gap-4">
      <ul className="m-0 flex list-none flex-col gap-4 p-0">
        {areas.map((area) => (
          <li key={area.name} className="flex flex-col gap-1.5">
            <span className="flex justify-between gap-3 text-sm">
              <b>{area.name}</b>
              <span className="text-muted">
                {copy.areaStat(area.notchs, area.places)}
              </span>
            </span>
            <Meter percent={Math.round((area.notchs / most) * 100)} />
          </li>
        ))}
      </ul>
    </Card>
  );
}
