"use client";

import { useState } from "react";

import { routes } from "@/config/routes";
import { ButtonLink } from "@/shared/components/dashboard/button";
import { Card, InkCard, PanelTitle } from "@/shared/components/dashboard/card";
import { SegmentedTabs } from "@/shared/components/dashboard/controls";
import { EmptyState } from "@/shared/components/dashboard/states";
import { cn } from "@/shared/lib/cn";

import { dashboardContent, leaderboardContent } from "../../content";
import {
  getLeaderboard,
  getStanding,
  type LeaderboardRow,
  type Me,
  type MyRank,
  type Period,
  type PlaceRef,
  type Standing,
} from "../../lib/api";
import { dayMonth, initials, monthName, todayInIndia } from "../../lib/format";
import { useLoad } from "../../lib/use-load";
import { useMe } from "../me-context";
import { LoadError, Loading } from "../states";
import { VisibilitySwitch } from "../visibility-switch";
import { PassportPage } from "./passport-page";

const copy = dashboardContent.rank;

type Row = LeaderboardRow & { isMe: boolean };

/**
 * Marks my row. The API sends my handle when my name is shown; when it is
 * hidden, my row is the first hidden one with my rank and points.
 */
function markMe(rows: LeaderboardRow[], me: Me, mine: MyRank | null): Row[] {
  let index = rows.findIndex((row) => row.handle === me.handle);
  if (index < 0 && mine) {
    index = rows.findIndex(
      (row) =>
        !row.name && row.rank === mine.rank && row.points === mine.points,
    );
  }
  return rows.map((row, i) => ({ ...row, isMe: i === index }));
}

/** The closest row above me: the points I need for the next rank. */
const nextAbove = (rows: Row[], mine: MyRank) =>
  rows.filter((row) => !row.isMe && row.points > mine.points).at(-1) ?? null;

const medal = (rank: number) =>
  rank === 1
    ? "bg-volt text-ink"
    : rank === 2
      ? "bg-graphite text-paper"
      : rank === 3
        ? "bg-muted text-paper"
        : "";

/** The home city's leaderboard: the top 50 and where I stand. */
export function RankScreen() {
  const { me } = useMe();
  return (
    <PassportPage title={dashboardContent.titles.rank}>
      {me.city ? (
        <CityRank city={me.city} />
      ) : (
        <EmptyState
          icon="pin"
          title={copy.noCityTitle}
          body={leaderboardContent.noCity}
        >
          <ButtonLink href={routes.passportProfile} variant="dark">
            {leaderboardContent.goProfile}
          </ButtonLink>
        </EmptyState>
      )}
    </PassportPage>
  );
}

function CityRank({ city }: { city: PlaceRef }) {
  const { me } = useMe();
  const [period, setPeriod] = useState<Period>("month");
  const [month] = useState(() => monthName(todayInIndia().slice(0, 7)));
  const standing = useLoad(getStanding);
  const board = useLoad(
    () => getLeaderboard(city.id, period).then((data) => ({ ...data, period })),
    `${city.id}|${period}`,
  );
  // The other period's rows stay away while the picked one loads.
  const shown = board.data?.period === period ? board.data : undefined;
  const mine =
    standing.data?.[period === "month" ? "month" : "all_time"] ?? null;
  const rows = shown ? markMe(shown.leaders, me, mine) : [];

  return (
    <>
      <p className="-mt-1 text-[15px] text-muted sm:-mt-2">
        {copy.subtitle(
          city.name,
          period === "month" ? month : copy.periods.all,
          shown?.total_people_ranked ?? null,
        )}
      </p>
      <SegmentedTabs
        label={copy.periodLabel}
        value={period}
        onChange={setPeriod}
        options={[
          { value: "month", label: copy.periods.month },
          { value: "all", label: copy.periods.all },
        ]}
      />
      <div className="grid grid-cols-1 items-start gap-5 wide:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Card className="gap-1 p-2 sm:p-3">
          {board.error ? (
            <LoadError onRetry={board.reload} />
          ) : !shown ? (
            <Loading className="p-4" />
          ) : rows.length === 0 ? (
            <p className="m-0 p-4 text-sm text-muted">
              {leaderboardContent.empty}{" "}
              {period === "month" && leaderboardContent.firstOfMonth}
            </p>
          ) : (
            <ol className="m-0 flex list-none flex-col gap-0.5 p-0">
              {rows.map((row, index) => (
                <BoardRow key={index} row={row} me={me} />
              ))}
            </ol>
          )}
        </Card>

        <div className="flex min-w-0 flex-col gap-5">
          <InkCard className="gap-3 rounded-[20px]">
            {standing.error ? (
              <LoadError onRetry={standing.reload} onInk />
            ) : !standing.data ? (
              <Loading />
            ) : (
              <MyStanding
                mine={mine}
                next={mine ? nextAbove(rows, mine) : null}
                below={Boolean(shown && mine) && !rows.some((row) => row.isMe)}
              />
            )}
          </InkCard>
          {standing.data && <DecayNote standing={standing.data} />}
          <VisibilitySwitch className="rounded-[10px]" />
          <Card className="gap-2">
            <PanelTitle className="text-lg">
              {leaderboardContent.howTitle}
            </PanelTitle>
            <p className="m-0 text-sm text-muted">{leaderboardContent.rules}</p>
          </Card>
        </div>
      </div>
    </>
  );
}

function BoardRow({ row, me }: { row: Row; me: Me }) {
  const shownName = row.isMe ? (me.is_public ? me.name : null) : row.name;
  const handle = row.isMe ? (me.is_public ? me.handle : null) : row.handle;
  return (
    <li
      aria-current={row.isMe ? "true" : undefined}
      className={cn(
        "flex min-h-15 items-center gap-3 rounded-xl px-2.5 py-2",
        row.isMe && "bg-ink text-paper",
      )}
    >
      <span
        className={cn(
          "grid size-8 flex-none place-items-center rounded-full font-mono text-[13px]",
          medal(row.rank),
        )}
      >
        {row.rank}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "grid size-9 flex-none place-items-center rounded-full text-[13px] font-semibold",
          row.isMe ? "bg-volt text-ink" : "bg-block text-ink",
        )}
      >
        {initials(shownName)}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <b className="truncate text-[15px]">
          {row.isMe
            ? leaderboardContent.you(shownName)
            : (shownName ?? leaderboardContent.hidden)}
        </b>
        <span
          className={cn(
            "truncate text-[13px]",
            row.isMe ? "text-stone-light" : "text-muted",
          )}
        >
          {handle
            ? `@${handle}`
            : shownName
              ? null
              : leaderboardContent.nameHidden}
        </span>
      </span>
      <b className="font-mono text-sm font-normal">
        {dashboardContent.units.pts(row.points)}
      </b>
    </li>
  );
}

/** My rank, my points and how far the next rank is. */
function MyStanding({
  mine,
  next,
  below,
}: {
  mine: MyRank | null;
  next: Row | null;
  /** I'm ranked, but under the rows shown. */
  below: boolean;
}) {
  if (!mine) {
    return (
      <span className="text-sm text-stone-light">
        {leaderboardContent.unranked}
      </span>
    );
  }
  return (
    <>
      <span className="flex items-end justify-between">
        <span className="flex flex-col">
          <span className="text-[13px] text-stone-light">{copy.youPoints}</span>
          <b className="font-display text-4xl font-normal">#{mine.rank}</b>
        </span>
        <b className="font-display text-3xl font-normal text-volt">
          {mine.points}
        </b>
      </span>
      {next && !below && (
        <span className="block h-2 overflow-hidden rounded bg-paper/15">
          <i
            className="block h-full rounded bg-volt"
            style={{
              width: `${Math.round((mine.points / next.points) * 100)}%`,
            }}
          />
        </span>
      )}
      {(below || next || mine.rank === 1) && (
        <span className="text-sm text-stone-light">
          {below
            ? copy.below
            : next
              ? leaderboardContent.toNext(next.points - mine.points, next.rank)
              : copy.top}
        </span>
      )}
    </>
  );
}

/** Rank decay: how much of my points count for rank, and when that drops. */
function DecayNote({ standing }: { standing: Standing }) {
  const percent = standing.points_counted_percent;
  const day = standing.rank_drops_on ? dayMonth(standing.rank_drops_on) : null;
  if (percent === 100 && !day) return null;
  return (
    <Card className={cn("p-5", percent < 100 && "border-unnotched")}>
      <p role="status" className="m-0 text-sm">
        {percent < 100
          ? leaderboardContent.decaying(percent, day)
          : day && leaderboardContent.dropsOn(day)}
      </p>
    </Card>
  );
}
