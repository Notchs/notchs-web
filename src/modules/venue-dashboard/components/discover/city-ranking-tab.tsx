"use client";

import { useState } from "react";

import { cn } from "@/shared/lib/cn";

import { content } from "../../content";
import type { DiscoverResponse, VenueCategory } from "../../types";
import { Badge } from "@/shared/components/dashboard/badges";
import { Card } from "@/shared/components/dashboard/card";
import { SegmentedTabs } from "@/shared/components/dashboard/controls";
import { UnavailableBox } from "@/shared/components/dashboard/states";
import { VenueThumb } from "./venue-thumb";

const copy = content.discover;

export function CityRankingTab({ data }: { data: DiscoverResponse }) {
  const [category, setCategory] = useState<VenueCategory>("Cafe");
  const label =
    copy.rankingCategories.find((item) => item.value === category)?.label ?? "";
  const inCategory = data.venues.filter((venue) => venue.category === category);
  const ranked = inCategory
    .filter((venue) => venue.rank != null)
    .sort((a, b) => (a.rank ?? 0) - (b.rank ?? 0));
  const mine = ranked.find((venue) => venue.isMine);

  return (
    <>
      <div>
        <SegmentedTabs
          options={copy.rankingCategories}
          value={category}
          onChange={setCategory}
          label={copy.rankingCategoriesLabel}
        />
      </div>
      {ranked.length < data.minimumRankedVenues ? (
        <UnavailableBox
          badge={<Badge tone="line">{copy.notRanked}</Badge>}
          title={copy.notRankedTitle(label)}
          body={copy.notRankedBody(
            data.minimumRankedVenues,
            label.toLowerCase(),
            inCategory.length,
          )}
        />
      ) : (
        <>
          {mine && (
            <div className="flex flex-wrap items-end justify-between gap-4 rounded-[18px] bg-ink px-7 py-6 text-paper">
              <div className="flex flex-col gap-1">
                <span className="text-sm text-stone-light">
                  {copy.yourRank(label.toLowerCase(), data.rankingPeriod)}
                </span>
                <span className="font-display text-[56px] leading-none tracking-[-.02em] text-volt">
                  #{mine.rank}
                  <small className="font-sans text-lg font-normal tracking-normal text-stone-light">
                    {copy.ofCount(ranked.length)}
                  </small>
                </span>
              </div>
              <span className="rounded-full bg-volt/14 px-3 py-1.5 text-sm font-semibold text-volt">
                {copy.rankMove(mine.rankMove ?? 0)}
              </span>
            </div>
          )}
          <Card className="gap-0 p-0">
            <ol aria-label={copy.rankingListLabel(label)} className="m-0 p-0">
              {ranked.map((venue) => {
                const move = venue.rankMove ?? 0;
                return (
                  <li
                    key={venue.id}
                    className={cn(
                      "flex items-center gap-3.5 border-t border-line px-4.5 py-3 first:border-t-0",
                      venue.isMine && "bg-block",
                    )}
                  >
                    <span className="w-8.5 flex-none text-center font-display text-lg leading-none">
                      {venue.rank}
                    </span>
                    <VenueThumb venue={venue} />
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <b className="truncate text-[15px]">
                        {venue.name}
                        {venue.isMine && copy.you}
                      </b>
                      <span className="truncate text-[13px] text-muted">
                        {venue.area}
                      </span>
                    </span>
                    <span
                      className={cn(
                        "flex-none font-mono text-[13px]",
                        move < 0 ? "text-unnotched" : "text-muted",
                      )}
                    >
                      {move > 0 ? `▲ ${move}` : move < 0 ? `▼ ${-move}` : "–"}
                    </span>
                  </li>
                );
              })}
            </ol>
          </Card>
          <p className="m-0 text-[13px] text-muted">{copy.rankingBasis}</p>
        </>
      )}
    </>
  );
}
