"use client";

import { useState } from "react";

import { Card, InkCard, PanelTitle } from "@/shared/components/dashboard/card";
import { SegmentedTabs, Toggle } from "@/shared/components/dashboard/controls";
import { cn } from "@/shared/lib/cn";

import { dashboardContent } from "../../content";
import { exampleBoard, exampleSummary } from "../../mock/dashboard.dummydata";
import { initials } from "../passport-shell";
import { PassportPage } from "./passport-page";
import { nextUp, useStanding } from "./use-standing";

const copy = dashboardContent.rank;

type Period = "month" | "all";

const medal = (rank: number) =>
  rank === 1
    ? "bg-volt text-ink"
    : rank === 2
      ? "bg-graphite text-paper"
      : rank === 3
        ? "bg-muted text-paper"
        : "";

export function RankScreen() {
  const [period, setPeriod] = useState<Period>("month");
  // Example only: the real switch is the profile's "show my name" setting.
  const [shown, setShown] = useState(true);
  const { me, totals } = useStanding();
  const city = me.city?.name ?? exampleSummary.city;
  const mine = period === "month" ? totals.monthXp : totals.xp;
  const board = exampleBoard(period, {
    name: me.name,
    handle: me.handle,
    xp: mine,
  });
  const myRank = board.find((row) => row.me)?.rank ?? 0;
  const next = nextUp(board);
  const nextXp = next ? mine + next.xp : mine;

  return (
    <PassportPage title={dashboardContent.titles.rank} example>
      <p className="-mt-1 text-[15px] text-muted sm:-mt-2">
        {copy.subtitle(
          city,
          period === "month" ? exampleSummary.month : copy.since,
          exampleSummary.ranked,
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
          <ol className="m-0 flex list-none flex-col gap-0.5 p-0">
            {board.map((row) => {
              const named = row.me ? shown : Boolean(row.name);
              const name = row.me
                ? shown && me.name
                  ? copy.youNamed(me.name)
                  : copy.you
                : (row.name ?? copy.hidden);
              const sub = row.me
                ? shown
                  ? `@${me.handle}`
                  : copy.nameHidden
                : row.handle
                  ? `@${row.handle}`
                  : copy.nameHidden;
              return (
                <li
                  key={`${row.handle ?? "hidden"}-${row.xp}-${row.me}`}
                  aria-current={row.me ? "true" : undefined}
                  className={cn(
                    "flex min-h-15 items-center gap-3 rounded-xl px-2.5 py-2",
                    row.me && "bg-ink text-paper",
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
                      row.me ? "bg-volt text-ink" : "bg-block text-ink",
                    )}
                  >
                    {named ? initials(row.me ? me.name : row.name) : "N"}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <b className="truncate text-[15px]">{name}</b>
                    <span
                      className={cn(
                        "truncate text-[13px]",
                        row.me ? "text-stone-light" : "text-muted",
                      )}
                    >
                      {sub}
                    </span>
                  </span>
                  <b className="font-mono text-sm font-normal">
                    {copy.xp(row.xp)}
                  </b>
                </li>
              );
            })}
          </ol>
        </Card>

        <div className="flex min-w-0 flex-col gap-5">
          <InkCard className="gap-3 rounded-[20px]">
            <span className="flex items-end justify-between">
              <span className="flex flex-col">
                <span className="text-[13px] text-stone-light">
                  {copy.youXp}
                </span>
                <b className="font-display text-4xl font-normal">
                  {copy.yourRank(myRank)}
                </b>
              </span>
              <b className="font-display text-3xl font-normal text-volt">
                {mine}
              </b>
            </span>
            <span className="block h-2 overflow-hidden rounded bg-paper/15">
              <i
                className="block h-full rounded bg-volt"
                style={{
                  width: `${Math.round((mine / Math.max(nextXp, 1)) * 100)}%`,
                }}
              />
            </span>
            <span className="text-sm text-stone-light">
              {next ? copy.toNext(next.xp, next.rank) : copy.top}
            </span>
            <span className="text-[13px] text-stone-light">{copy.rule}</span>
          </InkCard>

          <Card className="gap-3">
            <span className="flex items-center justify-between gap-4">
              <span className="flex flex-col gap-0.5">
                <b className="text-[15px]">{copy.showName}</b>
                <span className="text-[13px] text-muted">
                  {shown ? copy.shown : copy.notShown}
                </span>
              </span>
              <Toggle
                checked={shown}
                onChange={setShown}
                label={copy.showName}
              />
            </span>
          </Card>

          <Card className="gap-2">
            <PanelTitle className="text-lg">{copy.howTitle}</PanelTitle>
            <p className="m-0 text-sm text-muted">{copy.howBody}</p>
          </Card>
        </div>
      </div>
    </PassportPage>
  );
}
