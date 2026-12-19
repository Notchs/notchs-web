"use client";

import { useState } from "react";

import { routes } from "@/config/routes";
import { Button } from "@/shared/components/dashboard/button";
import {
  Card,
  InkCard,
  Overline,
  SectionHead,
} from "@/shared/components/dashboard/card";
import { Meter } from "@/shared/components/dashboard/badges";
import { Icon } from "@/shared/components/dashboard/icon";
import { DashLink } from "@/shared/components/dashboard/link";

import { dashboardContent } from "../../content";
import {
  examplePlaces,
  exampleSummary,
  exampleTimeline,
  findPlace,
  nextReward,
  readyReward,
  visitsToGo,
  type DashPlace,
  type PlaceReward,
} from "../../mock/dashboard.dummydata";
import { ClaimDialog, type ClaimTarget } from "./claim-dialog";
import { PassportPage } from "./passport-page";
import { PlaceThumb } from "./place-thumb";
import { useStanding } from "./use-standing";

const copy = dashboardContent.home;
const { units } = dashboardContent;

export const placeHref = (id: string) => `${routes.passportPlaces}/${id}`;

/** Rewards the customer can claim now, one per place. */
export const readyRewards = () =>
  examplePlaces.flatMap((place) => {
    const reward = readyReward(place);
    return reward ? [{ place, reward }] : [];
  });

/** The reward closest to unlocking. */
function almostThere() {
  return examplePlaces
    .filter((place) => !place.off)
    .flatMap((place) => {
      const reward = nextReward(place);
      return reward ? [{ place, reward }] : [];
    })
    .sort(
      (a, b) =>
        visitsToGo(a.place.points, a.reward.cost) -
          visitsToGo(b.place.points, b.reward.cost) ||
        b.place.points - a.place.points,
    )[0];
}

export function HomeScreen() {
  const [claiming, setClaiming] = useState<ClaimTarget | null>(null);
  const { me } = useStanding();

  return (
    <PassportPage title={copy.greeting(me.name)} example>
      <p className="-mt-1 text-[15px] text-muted sm:-mt-2">
        {copy.where(me.city?.name ?? exampleSummary.city, exampleSummary.month)}
      </p>
      <div className="grid grid-cols-1 items-start gap-5 wide:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-5">
          <XpHero />
          <ReadyToClaim onClaim={setClaiming} />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <AlmostThere />
            <Quest />
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-5">
          <RecentNotchs />
          <DashLink
            href={routes.passportRewards}
            className="flex items-center gap-4 rounded-[10px] bg-volt p-5 text-ink"
          >
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <b className="text-base">{copy.twoThings}</b>
              <span className="text-sm">{copy.twoThingsBody}</span>
            </span>
            <Icon name="arrowR" />
          </DashLink>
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
      {claiming && (
        <ClaimDialog target={claiming} onClose={() => setClaiming(null)} />
      )}
    </PassportPage>
  );
}

/** City XP and rank, on Ink with the notch cut at the top. */
function XpHero() {
  const { me, totals, rank, next } = useStanding();
  const city = me.city?.name ?? exampleSummary.city;
  const stats = [
    { label: copy.stats.notchs, value: totals.notchs },
    { label: copy.stats.places, value: totals.places },
    { label: copy.stats.month, value: totals.thisMonth },
  ];

  return (
    <InkCard
      aria-label={copy.xpLabel}
      className="grid grid-cols-[minmax(0,1fr)_auto] gap-5 rounded-[20px] px-6 pt-8 pb-6 [clip-path:polygon(0_0,calc(50%-12px)_0,50%_18px,calc(50%+12px)_0,100%_0,100%_100%,0_100%)] sm:px-7"
    >
      <div className="flex flex-col gap-1.5">
        <Overline className="text-stone-light">{copy.xpLabel}</Overline>
        <b className="font-display text-5xl leading-none font-normal text-volt sm:text-6xl">
          {totals.xp}
        </b>
        <span className="text-sm text-stone-light">
          {copy.xpRule(next?.xp ?? null, next?.rank ?? null)}
        </span>
      </div>
      <div className="flex flex-col items-end">
        <b className="font-display text-3xl font-normal sm:text-4xl">#{rank}</b>
        <span className="text-[13px] text-stone-light">
          {copy.rankIn(city)}
        </span>
      </div>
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

function ReadyToClaim({ onClaim }: { onClaim: (target: ClaimTarget) => void }) {
  const ready = readyRewards();
  return (
    <section className="flex flex-col gap-3">
      <SectionHead title={copy.ready}>
        <DashLink
          href={routes.passportRewards}
          className="text-sm font-semibold underline-offset-4 hover:underline"
        >
          {copy.allRewards} →
        </DashLink>
      </SectionHead>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {ready.map(({ place, reward }) => (
          <RewardCard
            key={place.id}
            place={place}
            reward={reward}
            onClaim={onClaim}
          />
        ))}
      </div>
    </section>
  );
}

export function RewardCard({
  place,
  reward,
  onClaim,
  footnote,
}: {
  place: DashPlace;
  reward: PlaceReward;
  onClaim: (target: ClaimTarget) => void;
  footnote?: string;
}) {
  return (
    <Card className="gap-4 p-4 shadow-[inset_0_0_0_1.5px_var(--volt)]">
      <div className="flex items-center gap-3">
        <PlaceThumb name={place.name} kind={place.kind} />
        <span className="flex min-w-0 flex-1 flex-col">
          <b className="truncate text-base">{reward.name}</b>
          <span className="truncate text-[13px] text-muted">
            {place.name} · {units.pts(reward.cost)}
          </span>
        </span>
      </div>
      {footnote && <p className="m-0 text-[13px] text-muted">{footnote}</p>}
      <Button
        variant="volt"
        full
        onClick={() =>
          onClaim({ reward: reward.name, place: place.name, cost: reward.cost })
        }
      >
        {copy.claim}
      </Button>
    </Card>
  );
}

function AlmostThere() {
  const next = almostThere();
  if (!next) return null;
  const { place, reward } = next;
  return (
    <DashLink
      href={placeHref(place.id)}
      className="flex flex-col gap-2.5 rounded-[10px] border border-line bg-card p-5 transition-shadow duration-150 hover:shadow-[inset_0_0_0_1.5px_var(--ink)]"
    >
      <Overline>{copy.almost}</Overline>
      <b className="text-base">{copy.almostTitle(reward.name, place.name)}</b>
      <span className="flex items-center gap-2.5">
        <span className="flex-1">
          <Meter percent={Math.round((place.points / reward.cost) * 100)} />
        </span>
        <b className="font-mono text-xs font-normal">
          {place.points} / {reward.cost}
        </b>
      </span>
      <span className="text-[13px] text-muted">
        {units.moreVisits(visitsToGo(place.points, reward.cost))}
      </span>
    </DashLink>
  );
}

function Quest() {
  const { quest, month } = exampleSummary;
  return (
    <Card className="gap-2.5 p-5">
      <Overline>{copy.quest(month)}</Overline>
      <b className="text-base">{quest.title}</b>
      <span className="flex gap-1.5" aria-hidden="true">
        {Array.from({ length: quest.goal }, (_, index) => (
          <i
            key={index}
            className={`block h-2 flex-1 rounded ${index < quest.done ? "bg-ink" : "bg-block"}`}
          />
        ))}
      </span>
      <span className="text-[13px] text-muted">
        {copy.questProgress(quest.done, quest.goal, quest.note)}
      </span>
    </Card>
  );
}

function RecentNotchs() {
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
      <ul className="m-0 flex list-none flex-col p-0">
        {exampleTimeline.slice(0, 4).map((notch) => (
          <NotchRow key={notch.no} notch={notch} />
        ))}
      </ul>
    </Card>
  );
}

export function NotchRow({
  notch,
}: {
  notch: (typeof exampleTimeline)[number];
}) {
  const place = findPlace(notch.placeId);
  if (!place) return null;
  return (
    <li className="border-b border-line last:border-b-0">
      <DashLink
        href={placeHref(place.id)}
        className="flex min-h-16 items-center gap-3 py-2 hover:opacity-80"
      >
        <PlaceThumb name={place.name} kind={place.kind} size="sm" />
        <span className="flex min-w-0 flex-1 flex-col">
          <b className="truncate text-[15px]">{place.name}</b>
          <span className="truncate text-[13px] text-muted">
            {notch.when} · {notch.visit}
          </span>
        </span>
        <span className="flex flex-col items-end font-mono text-xs">
          <b className="font-normal">{units.plusPts(10)}</b>
          <span className="text-muted">{units.plusXp(notch.xp)}</span>
        </span>
      </DashLink>
    </li>
  );
}
