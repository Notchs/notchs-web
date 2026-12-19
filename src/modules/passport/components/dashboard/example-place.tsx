"use client";

import { useState } from "react";

import { routes } from "@/config/routes";
import { Badge } from "@/shared/components/dashboard/badges";
import { Button, ButtonLink } from "@/shared/components/dashboard/button";
import {
  Card,
  InkCard,
  Overline,
  SectionHead,
} from "@/shared/components/dashboard/card";
import { EmptyState, Banner } from "@/shared/components/dashboard/states";
import { cn } from "@/shared/lib/cn";

import { dashboardContent } from "../../content";
import {
  findPlace,
  kindColour,
  placeXp,
  visitsToGo,
  type DashPlace,
} from "../../mock/dashboard.dummydata";
import { ClaimDialog, type ClaimTarget } from "./claim-dialog";
import { ExampleBanner, PassportPage } from "./passport-page";
import { PlaceThumb } from "./place-thumb";

const copy = dashboardContent.place;
const { units } = dashboardContent;

/** A place with points and rewards of its own, on example data. */
export function ExamplePlace({ id }: { id: string }) {
  const place = findPlace(id);
  const back = { href: routes.passportNotchs, label: copy.back };

  return (
    <PassportPage title={place?.name ?? copy.back} back={back}>
      <ExampleBanner />
      {place ? (
        <PlaceBody place={place} />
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

function PlaceBody({ place }: { place: DashPlace }) {
  const [claiming, setClaiming] = useState<ClaimTarget | null>(null);
  const top = Math.max(...place.rewards.map((reward) => reward.cost));
  const marks = [0, ...place.rewards.map((reward) => reward.cost)]
    .filter((value, index, all) => all.indexOf(value) === index)
    .sort((a, b) => a - b);

  return (
    <>
      <div className="flex items-center gap-4">
        <PlaceThumb
          name={place.name}
          colour={kindColour[place.kind]}
          size="lg"
        />
        <span className="flex min-w-0 flex-col gap-1">
          <Badge className="self-start">{copy.kind[place.kind]}</Badge>
          <span className="text-[15px] text-muted">{place.area}</span>
        </span>
      </div>

      {place.off && (
        <Banner
          tone="info"
          icon="info"
          title={copy.offTitle}
          body={copy.offBody(place.points)}
        />
      )}

      <div className="grid grid-cols-1 items-start gap-5 wide:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-5">
          <InkCard className="gap-4 rounded-[20px]">
            <span className="flex items-end justify-between gap-3">
              <span className="flex flex-col gap-1.5">
                <Overline className="text-stone-light">
                  {copy.pointsTitle}
                </Overline>
                <b className="font-display text-5xl leading-none font-normal text-volt">
                  {place.points}
                </b>
              </span>
              <span className="text-right text-[13px] text-stone-light">
                {copy.pointsRule}
              </span>
            </span>
            <div className="flex flex-col gap-1.5">
              <span className="relative block h-2.5 overflow-hidden rounded bg-paper/15">
                <i
                  className="absolute inset-y-0 left-0 block rounded bg-volt"
                  style={{
                    width: `${Math.min(100, Math.round((place.points / top) * 100))}%`,
                  }}
                />
              </span>
              <span className="flex justify-between font-mono text-xs text-stone-light">
                {marks.map((mark) => (
                  <span key={mark}>{mark}</span>
                ))}
              </span>
            </div>
            <span className="text-sm text-stone-light">
              {copy.pointsOnlyHere(place.name, placeXp(place.visits))}
            </span>
          </InkCard>

          <section className="flex flex-col gap-3">
            <SectionHead title={copy.rewardsTitle(place.name)} />
            <ul className="m-0 flex list-none flex-col gap-3 p-0">
              {place.rewards.map((reward) => {
                const can =
                  !place.off && !reward.paused && place.points >= reward.cost;
                const toGo = reward.cost - place.points;
                return (
                  <li
                    key={reward.name}
                    className={cn(
                      "flex items-center gap-3 rounded-[10px] border border-line bg-card px-4 py-3",
                      can && "shadow-[inset_0_0_0_1.5px_var(--volt)]",
                      reward.paused && "opacity-60",
                    )}
                  >
                    <span className="flex min-w-0 flex-1 flex-col">
                      <b className="text-[15px]">{reward.name}</b>
                      <span className="text-[13px] text-muted">
                        {reward.paused
                          ? copy.rewardPaused(reward.cost)
                          : can
                            ? copy.rewardReady(reward.cost)
                            : copy.rewardToGo(
                                reward.cost,
                                units.moreVisits(
                                  visitsToGo(place.points, reward.cost),
                                ),
                              )}
                      </span>
                    </span>
                    {can ? (
                      <Button
                        variant="volt"
                        size="sm"
                        onClick={() =>
                          setClaiming({
                            reward: reward.name,
                            place: place.name,
                            cost: reward.cost,
                          })
                        }
                      >
                        {copy.claim}
                      </Button>
                    ) : (
                      <span className="font-mono text-xs text-muted">
                        {reward.paused ? copy.paused : copy.toGo(toGo)}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
            <p className="m-0 text-[13px] text-muted">
              {copy.rewardsNote(place.name)}
            </p>
          </section>
        </div>

        <Card className="gap-1 p-5">
          <SectionHead title={copy.visitsTitle} />
          <ol className="m-0 flex list-none flex-col p-0">
            {place.visitDates.map((date, index) => {
              const visitNo = place.visitDates.length - index;
              return (
                <li
                  key={`${date}-${visitNo}`}
                  className="flex min-h-13 items-center gap-3 border-b border-line last:border-b-0"
                >
                  <span className="grid size-9 flex-none place-items-center rounded-full bg-block font-mono text-xs">
                    {visitNo}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <b className="text-sm">{copy.visitNo(visitNo)}</b>
                    <span className="text-[13px] text-muted">{date}</span>
                  </span>
                  <span className="flex flex-col items-end font-mono text-xs">
                    <span>{units.plusPts(10)}</span>
                    <span className="text-muted">
                      {units.plusXp(visitNo === 1 ? 15 : 10)}
                    </span>
                  </span>
                </li>
              );
            })}
          </ol>
        </Card>
      </div>

      {claiming && (
        <ClaimDialog target={claiming} onClose={() => setClaiming(null)} />
      )}
    </>
  );
}
