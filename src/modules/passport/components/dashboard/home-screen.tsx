"use client";

import { useState } from "react";

import { routes } from "@/config/routes";
import { Meter } from "@/shared/components/dashboard/badges";
import {
  Card,
  InkCard,
  Overline,
  SectionHead,
} from "@/shared/components/dashboard/card";
import { Icon } from "@/shared/components/dashboard/icon";
import { DashLink } from "@/shared/components/dashboard/link";

import { dashboardContent, homeContent } from "../../content";
import {
  getHome,
  getNotches,
  getPlaces,
  type Home,
  type HomePlace,
  type NextStep,
} from "../../lib/api";
import { firstName, monthName, todayInIndia } from "../../lib/format";
import { placeHref, placeLinks } from "../../lib/places";
import { useLoad } from "../../lib/use-load";
import { useMe } from "../me-context";
import { LoadError, Loading } from "../states";
import { MonthlyReward } from "./monthly-reward";
import { NotchRow } from "./notch-row";
import { PassportPage } from "./passport-page";
import { PlaceThumb } from "./place-thumb";

const copy = dashboardContent.home;
const { units } = dashboardContent;

/** How many of the latest Notchs the home page lists. */
const RECENT = 4;

/** Passport home: totals and rank, what to do next and the latest Notchs. */
export function HomeScreen() {
  const { me } = useMe();
  const home = useLoad(getHome);
  const [opened] = useState(() => ({
    hour: new Date().getHours(),
    month: monthName(todayInIndia().slice(0, 7)),
  }));

  return (
    <PassportPage title={copy.greeting(firstName(me.name), opened.hour)}>
      <p className="-mt-1 text-[15px] text-muted sm:-mt-2">
        {copy.where(me.city?.name ?? null, opened.month)}
      </p>
      <div className="grid grid-cols-1 items-start gap-5 wide:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-5">
          <PointsHero home={home.data} />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <MonthlyReward />
            {home.data ? (
              <>
                {home.data.next_step && (
                  <NextStepCard step={home.data.next_step} />
                )}
                {home.data.unnotched && (
                  <TrendingCard place={home.data.unnotched} />
                )}
              </>
            ) : (
              <Card className="min-h-40 p-5">
                {home.error ? <LoadError onRetry={home.reload} /> : <Loading />}
              </Card>
            )}
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-5">
          <RecentNotchs />
          <div className="flex items-center gap-4 rounded-[10px] bg-volt p-5 text-ink">
            <Icon name="qr" size={24} />
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <b className="text-base">{homeContent.next.title}</b>
              <span className="text-sm">{homeContent.next.body}</span>
            </span>
          </div>
          <DashLink
            href={routes.passportClaim}
            className="flex items-center gap-4 rounded-[10px] border border-line bg-card p-5 transition-shadow duration-150 hover:shadow-[inset_0_0_0_1.5px_var(--ink)]"
          >
            <Icon name="camera" size={24} />
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <b className="text-base">{copy.missed}</b>
              <span className="text-sm text-muted">{copy.missedBody}</span>
            </span>
            <Icon name="chevR" />
          </DashLink>
        </div>
      </div>
    </PassportPage>
  );
}

/** Points and this month's rank, on Ink with the notch cut at the top. */
function PointsHero({ home }: { home: Home | undefined }) {
  const { me } = useMe();
  const stats = [
    { label: copy.stats.notchs, value: me.totals.total_notchs },
    { label: copy.stats.places, value: me.totals.places },
    { label: copy.stats.month, value: home?.notchs_this_month ?? "–" },
  ];

  return (
    <InkCard className="grid grid-cols-[minmax(0,1fr)_auto] gap-5 rounded-[20px] px-6 pt-8 pb-6 [clip-path:polygon(0_0,calc(50%-12px)_0,50%_18px,calc(50%+12px)_0,100%_0,100%_100%,0_100%)] sm:px-7">
      <div className="flex flex-col gap-1.5">
        <Overline className="text-stone-light">{copy.pointsLabel}</Overline>
        <b className="font-display text-5xl leading-none font-normal text-volt sm:text-6xl">
          {me.totals.points}
        </b>
        <span className="text-sm text-stone-light">
          {home?.notchs_this_month === 0
            ? homeContent.unranked
            : copy.pointsRule}
        </span>
      </div>
      {home?.rank && (
        <div className="flex flex-col items-end">
          <b className="font-display text-3xl font-normal sm:text-4xl">
            #{home.rank.rank}
          </b>
          <span className="max-w-28 text-right text-[13px] text-stone-light">
            {homeContent.rank(home.rank.city.name)}
          </span>
        </div>
      )}
      <div className="col-span-full grid grid-cols-3 gap-3">
        {stats.map((stat) => (
          <span
            key={stat.label}
            className="flex flex-col rounded-xl bg-paper/8 p-3.5"
          >
            <b className="font-display text-xl font-normal">{stat.value}</b>
            <span className="text-[13px] text-stone-light">{stat.label}</span>
          </span>
        ))}
      </div>
    </InkCard>
  );
}

/** The place they are closest to becoming a Regular at. */
function NextStepCard({ step }: { step: NextStep }) {
  return (
    <DashLink
      href={placeHref(step.venue_code)}
      className="flex flex-col gap-2.5 rounded-[10px] border border-line bg-card p-5 transition-shadow duration-150 hover:shadow-[inset_0_0_0_1.5px_var(--ink)]"
    >
      <Overline>{homeContent.nextStep.kicker}</Overline>
      <b className="text-base">{copy.regularAt(step.name)}</b>
      <span className="flex items-center gap-2.5">
        <span className="flex-1">
          <Meter
            percent={Math.min(
              100,
              Math.round((step.visits / Math.max(step.regular_at, 1)) * 100),
            )}
          />
        </span>
        <b className="font-mono text-xs font-normal">
          {homeContent.nextStep.progress(step.visits, step.regular_at)}
        </b>
      </span>
      <span className="text-[13px] text-muted">
        {units.moreVisits(step.regular_at - step.visits)}
      </span>
    </DashLink>
  );
}

/** A place trending in their city that they haven't been to. */
function TrendingCard({ place }: { place: HomePlace }) {
  return (
    <Card className="gap-3 p-5">
      <Overline>{homeContent.unnotched.trending}</Overline>
      <span className="flex items-center gap-3">
        <PlaceThumb name={place.name} colour={place.colour} />
        <span className="flex min-w-0 flex-1 flex-col">
          <b className="truncate text-base">{place.name}</b>
          <span className="truncate text-[13px] text-muted">{place.area}</span>
        </span>
      </span>
      <span className="text-[13px] text-muted">{copy.notBeen}</span>
    </Card>
  );
}

function RecentNotchs() {
  const notches = useLoad(() => getNotches(1, RECENT));
  const linkOf = placeLinks(useLoad(getPlaces).data);
  return (
    <Card className="gap-1 p-5">
      <SectionHead title={copy.recent}>
        <DashLink
          href={routes.passportNotchs}
          className="text-sm font-semibold underline-offset-4 hover:underline"
        >
          {copy.seeAll} →
        </DashLink>
      </SectionHead>
      {notches.error ? (
        <LoadError onRetry={notches.reload} />
      ) : !notches.data ? (
        <Loading />
      ) : notches.data.items.length === 0 ? (
        <p className="m-0 py-3 text-sm text-muted">
          {homeContent.recent.empty}
        </p>
      ) : (
        <ul className="-mx-2 my-0 flex list-none flex-col p-0">
          {notches.data.items.map((notch) => (
            <NotchRow
              key={notch.notch_number}
              notch={notch}
              href={linkOf(notch)}
            />
          ))}
        </ul>
      )}
    </Card>
  );
}
