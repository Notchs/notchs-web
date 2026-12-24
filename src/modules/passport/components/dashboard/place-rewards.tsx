"use client";

import { useState } from "react";

import { Badge, Meter } from "@/shared/components/dashboard/badges";
import { Button } from "@/shared/components/dashboard/button";
import {
  Card,
  Overline,
  SectionHead,
} from "@/shared/components/dashboard/card";
import { SegmentedTabs } from "@/shared/components/dashboard/controls";
import { DashLink } from "@/shared/components/dashboard/link";
import { EmptyState } from "@/shared/components/dashboard/states";
import { Table, TableWrap, Td, Th } from "@/shared/components/dashboard/table";

import { dashboardContent } from "../../content";
import {
  getMyRewards,
  getPlaces,
  getRewardHistory,
  type MyRedemption,
  type MyRewards,
  type PlaceKind,
  type PlaceReward,
  type RewardHistoryItem,
  type RewardPlace,
} from "../../lib/api";
import { fullDate } from "../../lib/format";
import { placeHref } from "../../lib/places";
import { useLoad } from "../../lib/use-load";
import { LoadError, Loading } from "../states";
import { PlaceThumb } from "./place-thumb";
import { RewardClaimDialog, type ClaimRequest } from "./reward-claim-dialog";

const copy = dashboardContent.rewards;
const placeCopy = dashboardContent.visitedPlace;
const { units } = dashboardContent;
const HISTORY_PAGE = 20;

type Tab = "ready" | "places" | "history";

/** What the claim dialog is showing: a new claim, or a code already waiting. */
export type Claiming =
  | { request: ClaimRequest; waiting?: undefined }
  | { waiting: MyRedemption; request?: undefined };

/** Each place's colour, from GET /me/places; grey when it can't be read. */
function coloursOf(kinds: PlaceKind[] | null) {
  const colours = new Map<string, string>();
  for (const kind of kinds ?? []) {
    for (const venue of kind.venues) colours.set(venue.venue_code, kind.colour);
  }
  return (venueCode: string) => colours.get(venueCode) ?? "";
}

/** The place's ready reward, if it can be claimed or a code is waiting. */
const readyAt = (place: RewardPlace) =>
  place.on_notchs && place.ready_reward ? place.ready_reward : null;

/** The upcoming reward closest to being ready, across live places. */
function nextUp(places: RewardPlace[]) {
  return places
    .flatMap((place) =>
      place.on_notchs && place.next_reward
        ? [{ place, reward: place.next_reward }]
        : [],
    )
    .sort((a, b) => a.reward.visits_to_go - b.reward.visits_to_go)[0];
}

/** Points and rewards at each place (GET /me/rewards), and past claims. */
export function PlaceRewards() {
  const [tab, setTab] = useState<Tab>("ready");
  const [claiming, setClaiming] = useState<Claiming | null>(null);
  const load = useLoad(() =>
    Promise.all([getMyRewards(), getPlaces().catch(() => null)]),
  );
  const [rewards, kinds] = load.data ?? [];
  const colourOf = coloursOf(kinds ?? null);

  if (load.error) return <LoadError onRetry={load.reload} />;
  if (!rewards) return <Loading />;

  return (
    <>
      <p className="m-0 text-[15px] text-muted">{copy.intro}</p>
      <WaitingCodes places={rewards.places} onShow={setClaiming} />
      <SegmentedTabs
        label={copy.tabsLabel}
        value={tab}
        onChange={setTab}
        options={[
          { value: "ready", label: copy.tabs.ready(rewards.ready_count) },
          { value: "places", label: copy.tabs.places },
          { value: "history", label: copy.tabs.history },
        ]}
      />
      {tab === "ready" && (
        <Ready rewards={rewards} colourOf={colourOf} onClaim={setClaiming} />
      )}
      {tab === "places" && <MyPlaces places={rewards.places} />}
      {tab === "history" && <History />}
      {claiming && (
        <RewardClaimDialog
          {...claiming}
          onClose={(changed) => {
            setClaiming(null);
            if (changed) load.reload();
          }}
        />
      )}
    </>
  );
}

/** A code claimed earlier that still works, so it can be shown again. */
function WaitingCodes({
  places,
  onShow,
}: {
  places: RewardPlace[];
  onShow: (claiming: Claiming) => void;
}) {
  const waiting = places.flatMap((place) =>
    place.waiting ? [place.waiting] : [],
  );
  if (waiting.length === 0) return null;
  return (
    <div className="flex flex-col gap-3">
      {waiting.map((claim) => (
        <Card
          key={claim.redemption_code}
          role="status"
          className="flex-row flex-wrap items-center gap-3 p-4 shadow-[inset_0_0_0_1.5px_var(--volt)]"
        >
          <span className="flex min-w-0 flex-1 flex-col">
            <b className="text-base">{copy.waitingTitle}</b>
            <span className="text-[13px] text-muted">
              {copy.waitingLine(claim.reward_name, claim.venue_name)}
            </span>
          </span>
          <Button variant="volt" onClick={() => onShow({ waiting: claim })}>
            {copy.showCode}
          </Button>
        </Card>
      ))}
    </div>
  );
}

/**
 * The claim button for one reward, or why it can't be claimed yet. The API
 * decides: `can_claim` needs the points, the place live, and a Notch today.
 */
export function ClaimAction({
  place,
  reward,
  onClaim,
}: {
  place: RewardPlace;
  reward: PlaceReward;
  onClaim: (claiming: Claiming) => void;
}) {
  const waiting = place.waiting;
  if (waiting && waiting.reward_code === reward.reward_code) {
    return (
      <Button variant="volt" full onClick={() => onClaim({ waiting })}>
        {copy.showCode}
      </Button>
    );
  }
  if (reward.can_claim && !waiting) {
    return (
      <Button
        variant="volt"
        full
        onClick={() =>
          onClaim({
            request: {
              rewardCode: reward.reward_code,
              reward: reward.name,
              place: place.venue_name,
              points: reward.points_needed,
            },
          })
        }
      >
        {dashboardContent.claim.start}
      </Button>
    );
  }
  const why = !place.on_notchs
    ? copy.offSafe
    : reward.is_paused
      ? copy.paused
      : reward.is_ready && !place.notched_today
        ? copy.needNotch
        : null;
  return why ? <p className="m-0 text-[13px] font-semibold">{why}</p> : null;
}

function Ready({
  rewards,
  colourOf,
  onClaim,
}: {
  rewards: MyRewards;
  colourOf: (venueCode: string) => string;
  onClaim: (claiming: Claiming) => void;
}) {
  const ready = rewards.places.flatMap((place) => {
    const reward = readyAt(place);
    return reward ? [{ place, reward }] : [];
  });
  const upcoming = nextUp(rewards.places);

  return (
    <>
      {ready.length ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 wide:grid-cols-3">
          {ready.map(({ place, reward }) => (
            <Card
              key={place.venue_code}
              className="gap-4 p-4 shadow-[inset_0_0_0_1.5px_var(--volt)]"
            >
              <div className="flex items-center gap-3">
                <PlaceThumb
                  name={place.venue_name}
                  colour={colourOf(place.venue_code)}
                />
                <span className="flex min-w-0 flex-1 flex-col">
                  <b className="truncate text-base">{reward.name}</b>
                  <span className="truncate text-[13px] text-muted">
                    {place.venue_name} · {units.pts(reward.points_needed)}
                  </span>
                </span>
              </div>
              <p className="m-0 text-[13px] text-muted">
                {copy.balance(
                  place.points,
                  place.points - reward.points_needed,
                )}
              </p>
              <ClaimAction place={place} reward={reward} onClaim={onClaim} />
            </Card>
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
          href={placeHref(upcoming.place.venue_code)}
          className="flex items-center gap-4 rounded-[10px] border border-line bg-card p-4 transition-shadow duration-150 hover:shadow-[inset_0_0_0_1.5px_var(--ink)]"
        >
          <PlaceThumb
            name={upcoming.place.venue_name}
            colour={colourOf(upcoming.place.venue_code)}
          />
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <Overline>{copy.nextUp}</Overline>
            <b className="text-base">{upcoming.reward.name}</b>
            <span className="text-[13px] text-muted">
              {copy.nextLine(
                upcoming.place.venue_name,
                upcoming.place.points,
                upcoming.reward.points_needed,
                units.moreVisits(upcoming.reward.visits_to_go),
              )}
            </span>
          </span>
        </DashLink>
      )}
    </>
  );
}

/** The line under a place: ready, the next reward, or why there's none. */
export function placeLine(place: RewardPlace) {
  if (!place.on_notchs) return copy.offSafe;
  const ready = readyAt(place);
  if (ready) return copy.readyNow(ready.name);
  if (place.next_reward) {
    return copy.nextAt(
      place.next_reward.name,
      place.next_reward.points_needed,
      units.moreVisits(place.next_reward.visits_to_go),
    );
  }
  return place.rewards.length ? "" : copy.noneHere;
}

function MyPlaces({ places }: { places: RewardPlace[] }) {
  const { columns } = copy;
  if (places.length === 0) {
    return (
      <EmptyState icon="pin" title={copy.noPlaces} body={copy.noPlacesBody} />
    );
  }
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
            {places.map((place) => {
              const goal =
                place.next_reward?.points_needed ??
                readyAt(place)?.points_needed ??
                0;
              return (
                <tr key={place.venue_code}>
                  <Td>
                    <DashLink
                      href={placeHref(place.venue_code)}
                      className="font-semibold underline-offset-4 hover:underline"
                    >
                      {place.venue_name}
                    </DashLink>
                  </Td>
                  <Td className="font-mono">{place.points}</Td>
                  <Td>
                    {goal > 0 && (
                      <Meter
                        percent={Math.min(
                          100,
                          Math.round((place.points / goal) * 100),
                        )}
                      />
                    )}
                  </Td>
                  <Td className="text-sm text-muted">{placeLine(place)}</Td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </TableWrap>
    </Card>
  );
}

/** What happened to a finished claim, in words. */
export function historyNote(item: RewardHistoryItem) {
  const { what, reasons } = copy;
  switch (item.status) {
    case "given":
      return what.given;
    case "rejected":
      return what.rejected(reasons[item.reject_reason ?? "other"]);
    case "cancelled":
      return what.cancelled;
    case "waiting":
      return what.waiting;
    default:
      return what.expired;
  }
}

/** Finished claims, newest first, a page at a time. */
function History() {
  const [pages, setPages] = useState(1);
  // Every page shown so far, read again together so none goes stale.
  const load = useLoad(async () => {
    const all = await Promise.all(
      Array.from({ length: pages }, (_, index) =>
        getRewardHistory(index + 1, HISTORY_PAGE),
      ),
    );
    const seen = new Set<string>();
    const items = all
      .flatMap((page) => page.items)
      .filter((item) => {
        // A claim that finished meanwhile can move onto the next page.
        if (seen.has(item.redemption_code)) return false;
        seen.add(item.redemption_code);
        return true;
      });
    return { items, total: all.at(-1)?.total ?? items.length };
  }, String(pages));
  const history = load.data;

  if (load.error) return <LoadError onRetry={load.reload} />;
  if (!history) return <Loading />;
  if (history.items.length === 0) {
    return (
      <EmptyState
        icon="gift"
        title={copy.historyEmpty}
        body={copy.historyEmptyBody}
      />
    );
  }

  const { columns } = copy;
  return (
    <>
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
              {history.items.map((item) => (
                <tr key={item.redemption_code}>
                  <Td className="font-semibold">{item.reward_name}</Td>
                  <Td>{item.venue_name}</Td>
                  <Td className="font-mono text-sm">
                    {fullDate(item.claimed_at)}
                  </Td>
                  <Td className="text-sm text-muted">{historyNote(item)}</Td>
                  <Td>
                    <Badge tone={item.result === "given" ? "ink" : "soft"}>
                      {copy.status[item.result]}
                    </Badge>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </TableWrap>
      </Card>
      {history.items.length < history.total && (
        <Button
          className="self-start"
          disabled={load.loading}
          onClick={() => setPages((count) => count + 1)}
        >
          {copy.more}
        </Button>
      )}
    </>
  );
}

/** The line under one reward on a place's page. */
function rewardLine(reward: PlaceReward) {
  if (reward.is_paused) return placeCopy.rewardPaused(reward.points_needed);
  if (reward.is_ready) return placeCopy.rewardReady(reward.points_needed);
  return placeCopy.rewardToGo(
    reward.points_needed,
    units.moreVisits(reward.visits_to_go),
  );
}

/** A place's page: its rewards, my points there, and the claim button. */
export function RewardsHere({ venueCode }: { venueCode: string }) {
  const [claiming, setClaiming] = useState<Claiming | null>(null);
  const load = useLoad(getMyRewards, venueCode);

  if (load.error) {
    return (
      <Card className="p-5">
        <LoadError onRetry={load.reload} />
      </Card>
    );
  }
  if (load.data === undefined) {
    return (
      <Card className="min-h-32 p-5">
        <Loading />
      </Card>
    );
  }
  const place = load.data?.places.find((row) => row.venue_code === venueCode);
  if (!place) return null;

  return (
    <Card className="gap-3 p-5">
      <SectionHead title={placeCopy.rewardsTitle} />
      <p className="m-0 text-sm text-muted">
        {placeCopy.pointsHere(place.points)}
      </p>
      {!place.on_notchs ? (
        <p className="m-0 text-sm font-semibold">{copy.offSafe}</p>
      ) : place.rewards.length === 0 ? (
        <p className="m-0 text-sm">{placeCopy.rewardsOff}</p>
      ) : (
        <ul className="m-0 flex list-none flex-col divide-y divide-line p-0">
          {place.rewards.map((reward) => (
            <li
              key={reward.reward_code}
              className="flex flex-col gap-2.5 py-3 first:pt-0 last:pb-0"
            >
              <span className="flex flex-col gap-0.5">
                <b className="text-[15px]">{reward.name}</b>
                <span className="text-[13px] text-muted">
                  {rewardLine(reward)}
                </span>
              </span>
              {reward.is_ready && (
                <ClaimAction
                  place={place}
                  reward={reward}
                  onClaim={setClaiming}
                />
              )}
            </li>
          ))}
        </ul>
      )}
      {claiming && (
        <RewardClaimDialog
          {...claiming}
          onClose={(changed) => {
            setClaiming(null);
            if (changed) load.reload();
          }}
        />
      )}
    </Card>
  );
}
