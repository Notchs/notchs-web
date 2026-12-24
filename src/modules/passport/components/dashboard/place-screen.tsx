"use client";

import dynamic from "next/dynamic";

import { routes } from "@/config/routes";
import { Badge } from "@/shared/components/dashboard/badges";
import { ButtonLink } from "@/shared/components/dashboard/button";
import {
  Card,
  InkCard,
  Overline,
  SectionHead,
} from "@/shared/components/dashboard/card";
import { EmptyState } from "@/shared/components/dashboard/states";

import { dashboardContent } from "../../content";
import { USES_MOCK } from "../../lib/config";
import { fullDate, nicheLabel, ordinal } from "../../lib/format";
import { getPlaceVisits, type PlaceVisits } from "../../lib/places";
import { useLoad } from "../../lib/use-load";
import { LoadError, Loading } from "../states";
import { PassportPage } from "./passport-page";
import { RewardsHere } from "./place-rewards";
import { PlaceThumb } from "./place-thumb";

const copy = dashboardContent.visitedPlace;
const { units } = dashboardContent;

/** Mock mode only: the design with points and rewards at the place. */
const ExamplePlace = dynamic(() =>
  import("./example-place").then((module) => module.ExamplePlace),
);

/** One place I've been to: my visits there and what they earned. */
export function PlaceScreen({ id }: { id: string }) {
  const place = useLoad(() => getPlaceVisits(id), id);
  if (USES_MOCK && place.data === null) return <ExamplePlace id={id} />;

  return (
    <PassportPage
      title={place.data?.venue.venue_name ?? copy.title}
      back={{ href: routes.passportNotchs, label: copy.back }}
    >
      {place.error ? (
        <LoadError onRetry={place.reload} />
      ) : place.data === undefined ? (
        <Loading />
      ) : place.data ? (
        <PlaceBody place={place.data} />
      ) : (
        <EmptyState
          icon="pin"
          title={copy.missingTitle}
          body={copy.missingBody}
        >
          <ButtonLink href={routes.passportNotchs} variant="dark">
            {copy.back}
          </ButtonLink>
        </EmptyState>
      )}
    </PassportPage>
  );
}

function PlaceBody({ place: { venue, kind, visits } }: { place: PlaceVisits }) {
  const points = visits?.reduce((sum, visit) => sum + visit.points, 0);
  return (
    <>
      <div className="flex items-center gap-4">
        <PlaceThumb name={venue.venue_name} colour={kind.colour} size="lg" />
        <span className="flex min-w-0 flex-col gap-1">
          <Badge className="self-start">{nicheLabel(kind.category)}</Badge>
          <span className="text-[15px] text-muted">
            {[venue.area, venue.city].filter(Boolean).join(", ")}
          </span>
        </span>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 wide:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-5">
          <InkCard className="gap-4 rounded-[20px]">
            <span className="flex items-end justify-between gap-3">
              <span className="flex flex-col gap-1.5">
                <Overline className="text-stone-light">
                  {copy.visitsHere}
                </Overline>
                <b className="font-display text-5xl leading-none font-normal text-volt">
                  {venue.visits}
                </b>
              </span>
              {points !== undefined && (
                <span className="text-right text-[13px] text-stone-light">
                  {copy.pointsEarned(points)}
                </span>
              )}
            </span>
            <span className="text-sm text-stone-light">
              {copy.firstLast(
                fullDate(venue.first_visit),
                fullDate(venue.last_visit),
              )}
            </span>
          </InkCard>
          <RewardsHere venueCode={venue.venue_code} />
        </div>

        {visits && (
          <Card className="gap-1 p-5">
            <SectionHead title={copy.visitsTitle} />
            <ol className="m-0 flex list-none flex-col p-0">
              {visits.map((visit) => (
                <li
                  key={visit.notch_number}
                  className="flex min-h-13 items-center gap-3 border-b border-line last:border-b-0"
                >
                  <span className="grid size-9 flex-none place-items-center rounded-full bg-block font-mono text-xs">
                    {visit.visit_number_here}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <b className="text-sm">
                      {copy.visitNo(ordinal(visit.visit_number_here))}
                    </b>
                    <span className="text-[13px] text-muted">
                      {fullDate(visit.visit_date)}
                    </span>
                  </span>
                  <span className="flex flex-col items-end font-mono text-xs">
                    <span>{units.plusPts(visit.points)}</span>
                    <span className="text-muted">
                      {units.notchNo(visit.notch_number)}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </Card>
        )}
      </div>
    </>
  );
}
