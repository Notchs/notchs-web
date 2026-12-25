"use client";

import { useState } from "react";

import { routes } from "@/config/routes";
import { Badge, Meter } from "@/shared/components/dashboard/badges";
import { Button, ButtonLink } from "@/shared/components/dashboard/button";
import { Card, SectionHead } from "@/shared/components/dashboard/card";
import { Chip, SegmentedTabs } from "@/shared/components/dashboard/controls";
import { DashLink } from "@/shared/components/dashboard/link";
import { EmptyState } from "@/shared/components/dashboard/states";

import { dashboardContent } from "../../content";
import {
  getNotches,
  getNotchsByLocation,
  getPlaces,
  type CityNotchs,
  type PlaceKind,
} from "../../lib/api";
import { dayMonth, nicheLabel, safeColour } from "../../lib/format";
import { placeHref, placeLinks } from "../../lib/places";
import { useLoad } from "../../lib/use-load";
import { useMe } from "../me-context";
import { LoadError, Loading } from "../states";
import { NotchRow } from "./notch-row";
import { PassportPage } from "./passport-page";
import { PlaceThumb } from "./place-thumb";

const copy = dashboardContent.notchs;
const { units } = dashboardContent;

/** Notchs per page; "Show more" loads the next page. */
const PAGE_SIZE = 20;

/** Visits that make a Regular (the API's rule, as on the home page). */
const REGULAR_AT = 5;

type View = keyof typeof copy.views;

const viewOptions = (Object.keys(copy.views) as View[]).map((value) => ({
  value,
  label: copy.views[value],
}));

/** My Notchs: my places by kind, every Notch, or my Notchs by area. */
export function NotchsScreen() {
  const { me } = useMe();
  const [view, setView] = useState<View>("places");
  // Shared by two of the views, so switching between them doesn't ask again.
  const visited = useLoad(getPlaces);
  const { total_notchs: notches, places, points } = me.totals;

  return (
    <PassportPage
      title={dashboardContent.titles.notchs}
      actions={
        <span className="max-sm:hidden">
          <ButtonLink href={routes.passportClaim} size="sm" icon="camera">
            {dashboardContent.titles.claim}
          </ButtonLink>
        </span>
      }
    >
      <p className="-mt-1 text-[15px] text-muted sm:-mt-2">
        {copy.summary(notches, places, points)}
      </p>
      <SegmentedTabs
        label={copy.viewLabel}
        options={viewOptions}
        value={view}
        onChange={setView}
      />
      {view === "places" && <Places {...visited} />}
      {view === "timeline" && <Timeline kinds={visited.data} />}
      {view === "areas" && <Areas />}
    </PassportPage>
  );
}

const NoNotchs = () => (
  <EmptyState icon="qr" title={copy.emptyTitle} body={copy.emptyBody} />
);

function Places({
  data: kinds,
  error,
  reload,
}: {
  data: PlaceKind[] | undefined;
  error: unknown;
  reload: () => void;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  if (error) return <LoadError onRetry={reload} />;
  if (!kinds) return <Loading />;
  if (kinds.length === 0) return <NoNotchs />;
  const shown = kinds.filter((kind) => !picked || kind.category === picked);

  return (
    <>
      {kinds.length > 1 && (
        <div
          role="group"
          aria-label={copy.kindLabel}
          className="flex flex-wrap gap-2"
        >
          <Chip selected={!picked} onClick={() => setPicked(null)}>
            <Dot colour="var(--volt)" />
            {copy.allKinds}
          </Chip>
          {kinds.map((kind) => (
            <Chip
              key={kind.category}
              selected={picked === kind.category}
              onClick={() => setPicked(kind.category)}
            >
              <Dot colour={safeColour(kind.colour)} />
              {nicheLabel(kind.category)}
            </Chip>
          ))}
        </div>
      )}
      <ul className="m-0 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 wide:grid-cols-3">
        {shown.flatMap((kind) =>
          kind.venues.map((venue) => (
            <li key={venue.venue_code}>
              <DashLink
                href={placeHref(venue.venue_code)}
                className="flex h-full flex-col gap-3 rounded-[10px] border border-line bg-card p-4 transition-shadow duration-150 hover:shadow-[inset_0_0_0_1.5px_var(--ink)]"
              >
                <span className="flex items-center gap-3">
                  <PlaceThumb name={venue.venue_name} colour={kind.colour} />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <b className="truncate text-base">{venue.venue_name}</b>
                    <span className="truncate text-[13px] text-muted">
                      {venue.area ?? venue.city}
                    </span>
                  </span>
                  <Badge tone={venue.visits >= REGULAR_AT ? "volt" : "soft"}>
                    {units.visits(venue.visits)}
                  </Badge>
                </span>
                <span className="flex items-center justify-between gap-2 font-mono text-xs">
                  <span>{copy.lastVisit(dayMonth(venue.last_visit))}</span>
                  <span className="text-muted">
                    {copy.firstVisit(dayMonth(venue.first_visit))}
                  </span>
                </span>
              </DashLink>
            </li>
          )),
        )}
      </ul>
    </>
  );
}

const Dot = ({ colour }: { colour: string }) => (
  <span
    aria-hidden="true"
    className="size-2 rounded-full"
    style={{ backgroundColor: colour }}
  />
);

/** Every Notch, newest first. */
function Timeline({ kinds }: { kinds: PlaceKind[] | undefined }) {
  const [pageCount, setPageCount] = useState(1);
  const notches = useLoad(
    () =>
      Promise.all(
        Array.from({ length: pageCount }, (_, index) =>
          getNotches(index + 1, PAGE_SIZE),
        ),
      ).then((pages) => ({
        items: pages.flatMap((page) => page.items),
        total: pages[0]?.total ?? 0,
      })),
    String(pageCount),
  );
  const linkOf = placeLinks(kinds);
  if (notches.error) return <LoadError onRetry={notches.reload} />;
  if (!notches.data) return <Loading />;
  const { items, total } = notches.data;
  if (items.length === 0) return <NoNotchs />;

  return (
    <>
      <Card className="gap-0 p-2 sm:p-3">
        <ol className="m-0 flex list-none flex-col p-0">
          {items.map((notch) => (
            <NotchRow
              key={notch.notch_number}
              notch={notch}
              href={linkOf(notch)}
            />
          ))}
        </ol>
      </Card>
      {items.length < total && (
        <Button
          className="self-start"
          disabled={notches.loading}
          onClick={() => setPageCount((count) => count + 1)}
        >
          {copy.more}
        </Button>
      )}
    </>
  );
}

function Areas() {
  const { data: cities, error, reload } = useLoad(getNotchsByLocation);
  if (error) return <LoadError onRetry={reload} />;
  if (!cities) return <Loading />;
  if (cities.length === 0) return <NoNotchs />;
  return cities.map((city) => (
    <CityAreas key={city.city.id} city={city} named={cities.length > 1} />
  ));
}

function CityAreas({ city, named }: { city: CityNotchs; named: boolean }) {
  const most = Math.max(1, ...city.areas.map((area) => area.total_notchs));
  return (
    <Card className="gap-4">
      {named && <SectionHead title={city.city.name} />}
      <ul className="m-0 flex list-none flex-col gap-4 p-0">
        {city.areas.map((area) => (
          <li key={area.area?.id ?? "other"} className="flex flex-col gap-1.5">
            <span className="flex justify-between gap-3 text-sm">
              <b>{area.area?.name ?? copy.otherAreas}</b>
              <span className="text-muted">
                {copy.areaStat(area.total_notchs, area.places)}
              </span>
            </span>
            <Meter percent={Math.round((area.total_notchs / most) * 100)} />
          </li>
        ))}
      </ul>
    </Card>
  );
}
