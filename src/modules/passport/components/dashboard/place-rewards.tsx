"use client";

import { useEffect, useState } from "react";

import { Badge } from "@/shared/components/dashboard/badges";
import { Button } from "@/shared/components/dashboard/button";
import { Card, InkCard } from "@/shared/components/dashboard/card";
import { Modal } from "@/shared/components/dashboard/modal";
import { EmptyState } from "@/shared/components/dashboard/states";

import { dashboardContent } from "../../content";
import {
  claimReward,
  errorMessage,
  getMyRewards,
  getRedemption,
  type MyPlaceRewards,
  type MyRedemption,
  type MyReward,
} from "../../lib/api";
import { useLoad } from "../../lib/use-load";
import { LoadError, Loading } from "../states";
import { PlaceThumb } from "./place-thumb";

const copy = dashboardContent.rewards;
const live = copy.live;
const claimCopy = dashboardContent.claim;
/** No kind colour from this endpoint: every place uses the neutral one. */
const NEUTRAL = "";
/** How often an open code checks whether the staff gave or rejected it. */
const POLL_MS = 4000;

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/** Seconds until `iso`, counting down once a second. */
function useSecondsUntil(iso: string) {
  const until = () =>
    Math.max(0, Math.round((new Date(iso).getTime() - Date.now()) / 1000));
  const [left, setLeft] = useState(until);
  useEffect(() => {
    const timer = setInterval(() => setLeft(until()), 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [iso]);
  return left;
}

/** Rewards at the customer's places, on real data: claim at the counter. */
export function PlaceRewards() {
  const { data, error, reload } = useLoad(getMyRewards);
  const [claiming, setClaiming] = useState<{
    place: MyPlaceRewards;
    reward: MyReward;
  } | null>(null);

  if (error) return <LoadError onRetry={reload} />;
  if (!data) return <Loading />;

  return (
    <>
      <p className="m-0 text-[15px] text-muted">{copy.intro}</p>
      {data.places.length === 0 ? (
        <EmptyState icon="gift" title={live.emptyTitle} body={live.emptyBody} />
      ) : (
        <div className="flex w-full max-w-140 flex-col gap-4">
          {data.places.map((place) => (
            <PlaceCard
              key={place.venue_code}
              place={place}
              pointsPerVisit={data.points_per_visit}
              onClaim={(reward) => setClaiming({ place, reward })}
            />
          ))}
        </div>
      )}
      {claiming && (
        <ClaimFlow
          place={claiming.place}
          reward={claiming.reward}
          onClose={() => {
            setClaiming(null);
            reload();
          }}
        />
      )}
    </>
  );
}

function PlaceCard({
  place,
  pointsPerVisit,
  onClaim,
}: {
  place: MyPlaceRewards;
  pointsPerVisit: number;
  onClaim: (reward: MyReward) => void;
}) {
  return (
    <Card className="gap-4 p-4 sm:p-5">
      <div className="flex items-center gap-3">
        <PlaceThumb name={place.venue_name} colour={NEUTRAL} />
        <span className="flex min-w-0 flex-1 flex-col">
          <h2 className="m-0 truncate text-base font-semibold">
            {place.venue_name}
          </h2>
          <span className="text-[13px] text-muted">
            {live.points(place.points, place.counted_visits)}
          </span>
        </span>
      </div>
      {/* The result stays on screen; the points update on the next visit. */}
      {place.waiting && <OpenCode redemption={place.waiting} />}
      {place.rewards.length > 0 && (
        <ul className="m-0 flex list-none flex-col divide-y divide-line border-t border-line p-0">
          {place.rewards.map((reward) => (
            <li
              key={reward.reward_code}
              className="flex flex-wrap items-center gap-3 py-3"
            >
              <span className="flex min-w-40 flex-1 flex-col gap-0.5">
                <b className="text-[15px]">{reward.name}</b>
                <span className="text-[13px] text-muted">
                  {rewardLine(place, reward, pointsPerVisit)}
                </span>
              </span>
              {reward.can_claim ? (
                <Button
                  variant="volt"
                  size="sm"
                  onClick={() => onClaim(reward)}
                >
                  {claimCopy.start}
                </Button>
              ) : reward.sold_out_today ? (
                <Badge tone="soft">{live.soldOutBadge}</Badge>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function rewardLine(
  place: MyPlaceRewards,
  reward: MyReward,
  pointsPerVisit: number,
) {
  const needed = live.needed(reward.points_needed, reward.visits_needed);
  let why = "";
  if (reward.points_to_go > 0) {
    why = live.toGo(
      reward.points_to_go,
      Math.ceil(reward.points_to_go / pointsPerVisit),
    );
  } else if (reward.sold_out_today) {
    why = live.soldOut;
  } else if (place.waiting) {
    why = live.waitingElsewhere;
  } else if (!place.notched_today) {
    why = live.notchFirst;
  }
  return why ? `${needed} · ${why}` : needed;
}

/** A code still working: shown until the staff give or reject it, or it runs out. */
function OpenCode({ redemption }: { redemption: MyRedemption }) {
  const [current, setCurrent] = useState(redemption);
  const left = useSecondsUntil(current.expires_at);
  const isOpen = current.status === "waiting" && left > 0;

  useEffect(() => {
    if (!isOpen) return;
    const timer = setInterval(() => {
      getRedemption(current.redemption_code).then(setCurrent, () => {});
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [isOpen, current.redemption_code]);

  const status = isOpen
    ? "waiting"
    : current.status === "waiting"
      ? "expired"
      : current.status;

  if (status !== "waiting") {
    return (
      <p
        role="status"
        className="m-0 rounded-[10px] bg-block p-4 text-[15px] font-semibold"
      >
        {status === "given"
          ? live.results.given(current.reward_name)
          : live.results[status]}
      </p>
    );
  }

  return (
    <InkCard className="items-center gap-2 px-5 py-6 text-center">
      <span className="text-[13px] text-stone-light">{live.waitingTitle}</span>
      <b
        aria-label={current.code.split("").join(" ")}
        className="font-mono text-5xl font-normal tracking-[.3em] text-volt"
      >
        {current.code}
      </b>
      <span className="text-sm">{live.waitingBody(current.reward_name)}</span>
      <span
        role="timer"
        aria-live="off"
        className="font-mono text-sm text-stone-light"
      >
        {claimCopy.expiresIn(clock(left))}
      </span>
    </InkCard>
  );
}

/** Confirm, then claim: the API locks the points and gives the code. */
function ClaimFlow({
  place,
  reward,
  onClose,
}: {
  place: MyPlaceRewards;
  reward: MyReward;
  onClose: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [claimed, setClaimed] = useState<MyRedemption | null>(null);
  const minutes = 10;

  const claim = async () => {
    setBusy(true);
    setProblem(null);
    try {
      setClaimed(await claimReward(reward.reward_code));
    } catch (error) {
      setProblem(errorMessage(error, live.claimFailed));
    } finally {
      setBusy(false);
    }
  };

  if (claimed) {
    return (
      <Modal
        title={claimCopy.codeTitle}
        overline={`${claimed.reward_name} · ${claimed.venue_name}`}
        closable
        onClose={onClose}
        actions={
          <Button variant="dark" onClick={onClose}>
            {claimCopy.done}
          </Button>
        }
      >
        <OpenCode redemption={claimed} />
        <div className="flex flex-col gap-2">
          <b className="text-sm">{claimCopy.stepsTitle}</b>
          <ol className="m-0 flex list-decimal flex-col gap-1.5 pl-5 text-sm text-muted">
            {claimCopy.steps.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ol>
          <p className="m-0 text-[13px] text-muted">{claimCopy.returnNote}</p>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      title={claimCopy.confirmTitle(reward.name)}
      icon="gift"
      closable
      onClose={onClose}
      actions={
        <>
          <Button onClick={onClose}>{claimCopy.cancel}</Button>
          <Button variant="primary" disabled={busy} onClick={claim}>
            {claimCopy.confirm}
          </Button>
        </>
      }
    >
      <p className="m-0 text-[15px] text-muted">
        {claimCopy.confirmBody(place.venue_name, reward.points_needed, minutes)}
      </p>
      <p className="m-0 text-sm font-semibold">{claimCopy.atCounter}</p>
      {problem && (
        <p role="alert" className="m-0 text-sm font-semibold text-unnotched">
          {problem}
        </p>
      )}
    </Modal>
  );
}
