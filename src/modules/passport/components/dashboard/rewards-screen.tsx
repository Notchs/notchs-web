"use client";

import { useState } from "react";

import { Badge, Meter } from "@/shared/components/dashboard/badges";
import { Card, Overline } from "@/shared/components/dashboard/card";
import { SegmentedTabs } from "@/shared/components/dashboard/controls";
import { DashLink } from "@/shared/components/dashboard/link";
import { EmptyState } from "@/shared/components/dashboard/states";
import { Table, TableWrap, Td, Th } from "@/shared/components/dashboard/table";

import { dashboardContent } from "../../content";
import {
  examplePlaces,
  exampleRewardHistory,
  findPlace,
  nextReward,
  readyReward,
  visitsToGo,
} from "../../mock/dashboard.dummydata";
import { ClaimDialog, type ClaimTarget } from "./claim-dialog";
import { placeHref, readyRewards, RewardCard } from "./home-screen";
import { PassportPage } from "./passport-page";
import { PlaceThumb } from "./place-thumb";

const copy = dashboardContent.rewards;
const { units } = dashboardContent;

type Tab = "ready" | "places" | "history";

export function RewardsScreen() {
  const [tab, setTab] = useState<Tab>("ready");
  const [claiming, setClaiming] = useState<ClaimTarget | null>(null);
  const ready = readyRewards();

  return (
    <PassportPage title={dashboardContent.titles.rewards} example>
      <p className="-mt-1 text-[15px] text-muted sm:-mt-2">{copy.intro}</p>
      <SegmentedTabs
        label={copy.tabsLabel}
        value={tab}
        onChange={setTab}
        options={[
          { value: "ready", label: copy.tabs.ready(ready.length) },
          { value: "places", label: copy.tabs.places },
          { value: "history", label: copy.tabs.history },
        ]}
      />
      {tab === "ready" && <Ready onClaim={setClaiming} />}
      {tab === "places" && <MyPlaces />}
      {tab === "history" && <History />}
      {claiming && (
        <ClaimDialog target={claiming} onClose={() => setClaiming(null)} />
      )}
    </PassportPage>
  );
}

function Ready({ onClaim }: { onClaim: (target: ClaimTarget) => void }) {
  const ready = readyRewards();
  const upcoming = examplePlaces
    .filter((place) => !place.off)
    .flatMap((place) => {
      const reward = nextReward(place);
      return reward ? [{ place, reward }] : [];
    })
    .sort(
      (a, b) =>
        visitsToGo(a.place.points, a.reward.cost) -
        visitsToGo(b.place.points, b.reward.cost),
    )[0];

  return (
    <>
      {ready.length ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 wide:grid-cols-3">
          {ready.map(({ place, reward }) => (
            <RewardCard
              key={place.id}
              place={place}
              reward={reward}
              onClaim={onClaim}
              footnote={copy.balance(place.points, place.points - reward.cost)}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon="gift"
          title={copy.noneReady}
          body={copy.noneReadyBody}
        />
      )}
      {upcoming && (
        <DashLink
          href={placeHref(upcoming.place.id)}
          className="flex items-center gap-4 rounded-[10px] border border-line bg-card p-4 transition-shadow duration-150 hover:shadow-[inset_0_0_0_1.5px_var(--ink)]"
        >
          <PlaceThumb name={upcoming.place.name} kind={upcoming.place.kind} />
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <Overline>{copy.nextUp}</Overline>
            <b className="text-base">{upcoming.reward.name}</b>
            <span className="text-[13px] text-muted">
              {copy.nextLine(
                upcoming.place.name,
                upcoming.place.points,
                upcoming.reward.cost,
                units.moreVisits(
                  visitsToGo(upcoming.place.points, upcoming.reward.cost),
                ),
              )}
            </span>
          </span>
        </DashLink>
      )}
    </>
  );
}

function MyPlaces() {
  const { columns } = copy;
  return (
    <Card className="p-0">
      <TableWrap>
        <Table>
          <thead>
            <tr>
              <Th>{columns.place}</Th>
              <Th>{columns.points}</Th>
              <Th className="w-[28%]">{columns.progress}</Th>
              <Th>{columns.next}</Th>
            </tr>
          </thead>
          <tbody>
            {examplePlaces.map((place) => {
              const ready = readyReward(place);
              const next = nextReward(place);
              const goal = next?.cost ?? ready?.cost ?? place.points;
              const line = place.off
                ? copy.offSafe
                : ready
                  ? copy.readyNow(ready.name)
                  : next
                    ? copy.nextAt(
                        next.name,
                        next.cost,
                        units.moreVisits(visitsToGo(place.points, next.cost)),
                      )
                    : "";
              return (
                <tr key={place.id}>
                  <Td>
                    <DashLink
                      href={placeHref(place.id)}
                      className="font-semibold underline-offset-4 hover:underline"
                    >
                      {place.name}
                    </DashLink>
                  </Td>
                  <Td className="font-mono">{place.points}</Td>
                  <Td>
                    <Meter
                      percent={Math.min(
                        100,
                        Math.round((place.points / Math.max(goal, 1)) * 100),
                      )}
                    />
                  </Td>
                  <Td className="text-sm text-muted">{line}</Td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </TableWrap>
    </Card>
  );
}

function History() {
  const { columns } = copy;
  return (
    <Card className="p-0">
      <TableWrap>
        <Table>
          <thead>
            <tr>
              <Th>{columns.reward}</Th>
              <Th>{columns.place}</Th>
              <Th>{columns.date}</Th>
              <Th>{columns.what}</Th>
              <Th>{columns.status}</Th>
            </tr>
          </thead>
          <tbody>
            {exampleRewardHistory.map((event) => (
              <tr key={`${event.placeId}-${event.date}`}>
                <Td className="font-semibold">{event.reward}</Td>
                <Td>{findPlace(event.placeId)?.name}</Td>
                <Td className="font-mono text-sm">{event.date}</Td>
                <Td className="text-sm text-muted">{event.note}</Td>
                <Td>
                  <Badge tone={event.status === "given" ? "ink" : "soft"}>
                    {copy.status[event.status]}
                  </Badge>
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </TableWrap>
    </Card>
  );
}
