"use client";

import Link from "next/link";

import { routes } from "@/config/routes";
import { ArrowRightIcon } from "@/shared/components/icons";
import { cn } from "@/shared/lib/cn";

import { homeContent as copy, notchRowContent } from "../content";
import {
  getHome,
  getNotches,
  getReward,
  getStanding,
  type Home,
  type HomePlace,
  type NextStep,
  type Reward,
} from "../lib/api";
import {
  dayMonth,
  firstName,
  monthName,
  monthYear,
  nicheLabel,
  notchNumber,
  ordinal,
} from "../lib/format";
import { useLoad } from "../lib/use-load";
import { useMe } from "./me-context";
import { NotchTile } from "./notch-tile";
import { LoadError, Loading } from "./states";
import { TotalsGrid } from "./totals-grid";
import { VisibilitySwitch } from "./visibility-switch";

const RECENT = 3;

type HomeLoad = ReturnType<typeof useLoad<Home>>;

/** The rank row: #4 in Ahmedabad this month, or how to get one. */
function RankLine({ rank, city }: { rank: number; city: string }) {
  return (
    <p className="flex items-center gap-3 text-[.9375rem] sm:text-[1.0625rem]">
      <span className="rounded-2xl bg-volt px-3.5 py-2 font-display text-xl font-extrabold text-ink sm:text-[1.75rem]">
        #{rank}
      </span>
      {copy.rank(city)}
    </p>
  );
}

/**
 * Before /me/home answers (or if it fails, e.g. an API that doesn't have it
 * yet), the rank comes from the leaderboard as before.
 */
function StandingRank() {
  const { me } = useMe();
  const standing = useLoad(getStanding);
  const month = standing.data?.month;
  const city = me.city?.name;
  return month && city ? (
    <RankLine rank={month.rank} city={city} />
  ) : (
    <p className="max-w-[34ch] text-[.9375rem] text-paper/75">
      {standing.loading ? " " : copy.unranked}
    </p>
  );
}

function Totals({ home }: { home: HomeLoad }) {
  const { me } = useMe();
  const data = home.data;

  return (
    <section
      aria-label={copy.totals.label}
      className="flex flex-col gap-6 rounded-[28px] bg-panel px-6 pt-9 pb-6 text-paper notch notch-lg sm:px-8"
    >
      {data && (
        <>
          <p className="flex items-end gap-4">
            <span className="font-display text-[3.5rem] leading-[.85] font-extrabold tracking-[-.03em] text-volt sm:text-[4.5rem]">
              {data.notchs_this_month}
            </span>
            <span className="flex flex-col gap-1 text-[.9375rem] leading-tight sm:text-[1.0625rem]">
              <span className="text-xs font-semibold tracking-[.14em] text-paper/75 uppercase">
                {monthName(data.month)}
              </span>
              {copy.thisMonth(data.notchs_this_month)}
            </span>
          </p>
          <div className="h-px bg-paper/15" />
          <p className="-mb-3 text-xs font-semibold tracking-[.14em] text-paper/75 uppercase">
            {copy.allTime}
          </p>
        </>
      )}
      <TotalsGrid totals={me.totals} />
      <div className="h-px bg-paper/15" />
      <div className="flex flex-wrap items-center justify-between gap-3">
        {data ? (
          data.rank ? (
            <RankLine rank={data.rank.rank} city={data.rank.city.name} />
          ) : (
            <p className="max-w-[34ch] text-[.9375rem] text-paper/75">
              {copy.unranked}
            </p>
          )
        ) : home.error ? (
          <StandingRank />
        ) : (
          <p className="text-[.9375rem]"> </p>
        )}
        <Link
          href={routes.passportLeaderboard}
          className="group flex min-h-11 items-center gap-2 rounded-full border border-paper/30 px-5 text-[.9375rem] font-semibold"
        >
          {copy.seeLeaderboard}
          <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </section>
  );
}

function RewardCard({ reward }: { reward: Reward }) {
  const done = Math.min(reward.new_cafes, reward.needed);
  return (
    <section
      aria-labelledby="reward-title"
      className="flex flex-col gap-4 rounded-3xl border border-line bg-card p-6"
    >
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-semibold tracking-[.14em] text-muted uppercase">
          {copy.reward.kicker}
        </span>
        <h2
          id="reward-title"
          className="font-display text-[1.375rem] font-extrabold tracking-[-.02em] sm:text-[1.75rem]"
        >
          {copy.reward.title(reward.value_rupees)}
        </h2>
        <p className="text-[.9375rem] text-muted">
          {copy.reward.rule(reward.needed)}
        </p>
      </div>
      <div
        role="img"
        aria-label={copy.reward.progressLabel(done, reward.needed)}
        className="grid gap-2"
        style={{
          gridTemplateColumns: `repeat(${reward.needed}, minmax(0, 1fr))`,
        }}
      >
        {Array.from({ length: reward.needed }, (_, i) => (
          <span
            key={i}
            className={cn(
              "h-2.5 rounded-full",
              i < done ? "bg-[#2f5bd3]" : "bg-block",
            )}
          />
        ))}
      </div>
      <div className="flex justify-between text-[.9375rem]">
        <span className="font-semibold">
          {copy.reward.progress(done, reward.needed)}
        </span>
        <span className="text-muted">
          {reward.eligible
            ? copy.reward.unlocked
            : copy.reward.toGo(reward.needed - done)}
        </span>
      </div>
    </section>
  );
}

function Reward() {
  const reward = useLoad(getReward);
  if (reward.data) return <RewardCard reward={reward.data} />;
  if (reward.error) return <LoadError onRetry={reward.reload} />;
  return <Loading className="min-h-48 py-6 text-muted" />;
}

function Recent() {
  const notches = useLoad(() => getNotches(1, RECENT));
  const items = notches.data?.items;

  return (
    <section aria-labelledby="recent-title" className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 id="recent-title" className="text-lg font-semibold">
          {copy.recent.title}
        </h2>
        <Link
          href={routes.passportNotchs}
          className="flex min-h-11 items-center text-[.9375rem] font-semibold"
        >
          {copy.recent.seeAll}
        </Link>
      </div>
      {notches.error ? (
        <LoadError onRetry={notches.reload} />
      ) : !items ? (
        <Loading />
      ) : items.length === 0 ? (
        <p className="text-muted">{copy.recent.empty}</p>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {items.map((notch) => (
            <li key={notch.notch_no}>
              <Link
                href={routes.passportNotchs}
                className="flex items-center gap-4 rounded-[20px] border border-line bg-card px-4 py-3.5"
              >
                <NotchTile colour={notch.colour} />
                <span className="flex min-w-0 grow flex-col gap-0.5">
                  <span className="font-semibold">{notch.venue_name}</span>
                  <span className="text-sm text-muted">
                    {notchRowContent.meta(
                      nicheLabel(notch.niche),
                      notchNumber(notch.notch_no),
                      ordinal(notch.visit_no_at_venue),
                      dayMonth(notch.visit_date),
                    )}
                  </span>
                </span>
                <span className="font-display font-extrabold">
                  +{notch.points}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** "Next step": the place they are closest to becoming a Regular at. */
function NextStepCard({ step }: { step: NextStep }) {
  const done = Math.min(step.visits, step.regular_at);
  return (
    <section
      aria-labelledby="next-step-title"
      className="flex flex-col gap-3 rounded-3xl border border-line bg-card p-6"
    >
      <span className="text-xs font-semibold tracking-[.14em] text-muted uppercase">
        {copy.nextStep.kicker}
      </span>
      <div className="flex items-baseline justify-between gap-3">
        <h2
          id="next-step-title"
          className="font-display text-[1.375rem] leading-tight font-extrabold tracking-[-.02em]"
        >
          {step.name}
        </h2>
        <span className="flex-none font-mono text-sm text-muted">
          {copy.nextStep.progress(done, step.regular_at)}
        </span>
      </div>
      <div
        role="img"
        aria-label={copy.nextStep.progressLabel(done, step.regular_at)}
        className="h-2 overflow-hidden rounded-full bg-block"
      >
        <span
          className="block h-full rounded-full bg-foreground"
          style={{ width: `${(done / step.regular_at) * 100}%` }}
        />
      </div>
      <p className="text-[.9375rem]">
        {copy.nextStep.toGo(step.regular_at - done)}
      </p>
    </section>
  );
}

/** "Unnotched": a place trending near them that they haven't been to. */
function UnnotchedCard({ place }: { place: HomePlace }) {
  return (
    <section
      aria-labelledby="unnotched-title"
      className="flex flex-col gap-1 rounded-3xl border border-line bg-card p-6"
    >
      <span className="text-xs font-semibold tracking-[.14em] text-unnotched uppercase">
        {copy.unnotched.kicker}
      </span>
      <h2
        id="unnotched-title"
        className="font-display text-[1.375rem] leading-tight font-extrabold tracking-[-.02em]"
      >
        {place.name}
      </h2>
      <p className="text-[.9375rem] text-muted">
        {[place.area, copy.unnotched.trending].filter(Boolean).join(" · ")}
      </p>
    </section>
  );
}

/** How to get a Notch: when there is no next step or trending place. */
function GetNextNotch() {
  return (
    <section className="flex flex-col gap-2 rounded-3xl border-[1.5px] border-dashed border-line p-6">
      <h2 className="font-semibold">{copy.next.title}</h2>
      <p className="text-[.9375rem] leading-normal text-muted">
        {copy.next.body}
      </p>
    </section>
  );
}

/**
 * The next step and a trending place from /me/home. Each shows only when the
 * API has something real; with neither (or if the call fails), how to get a
 * Notch shows instead.
 */
function WhereNext({ home }: { home: HomeLoad }) {
  const data = home.data;
  if (!data) {
    return home.error ? <GetNextNotch /> : <Loading className="min-h-32" />;
  }
  if (!data.next_step && !data.unnotched) return <GetNextNotch />;
  return (
    <>
      {data.next_step && <NextStepCard step={data.next_step} />}
      {data.unnotched && <UnnotchedCard place={data.unnotched} />}
    </>
  );
}

/**
 * Passport home: this month's Notchs and rank (/me/home), totals, the next
 * step and a trending place (/me/home), this month's reward and the latest
 * Notchs.
 */
export function HomeScreen() {
  const { me } = useMe();
  const home = useLoad(getHome);
  const details = [
    `@${me.handle}`,
    me.city?.name,
    copy.memberSince(monthYear(me.member_since)),
    me.founding_member_no ? copy.foundingMember(me.founding_member_no) : null,
  ].filter(Boolean);

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col gap-6">
        <section className="flex flex-col gap-3">
          <p className="flex items-center gap-3.5 text-xs font-semibold tracking-[.18em] text-muted uppercase before:h-px before:w-8 before:bg-current">
            {copy.kicker}
          </p>
          <h1 className="font-display text-[2.5rem] leading-[1.02] font-extrabold tracking-[-.03em] sm:text-[4.5rem]">
            {copy.hello(firstName(me.name))}
          </h1>
          <p className="text-[.9375rem] text-muted sm:text-[1.0625rem]">
            {details.join(" · ")}
          </p>
        </section>
        <Totals home={home} />
        <VisibilitySwitch />
      </div>
      <div className="flex min-w-0 flex-col gap-6">
        <WhereNext home={home} />
        <Reward />
        <Recent />
      </div>
    </div>
  );
}
