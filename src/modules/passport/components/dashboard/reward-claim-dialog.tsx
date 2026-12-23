"use client";

import { useEffect, useRef, useState } from "react";

import { Button } from "@/shared/components/dashboard/button";
import { Modal } from "@/shared/components/dashboard/modal";

import { dashboardContent } from "../../content";
import {
  claimReward,
  errorMessage,
  getRedemption,
  type MyRedemption,
} from "../../lib/api";

const copy = dashboardContent.claim;
const { reasons } = dashboardContent.rewards;

/** How long a code works, as the API sets it. */
export const CODE_MINUTES = 10;
/** How often the open code asks whether the counter has settled it. */
export const POLL_MS = 3000;

/** What to claim: a reward the API says is claimable now. */
export type ClaimRequest = {
  rewardCode: string;
  reward: string;
  place: string;
  points: number;
};

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

const secondsUntil = (iso: string) =>
  Math.max(0, Math.ceil((Date.parse(iso) - Date.now()) / 1000));

/** Seconds left until `iso`, counting down once a second. */
function useSecondsUntil(iso: string) {
  const [left, setLeft] = useState(() => secondsUntil(iso));
  useEffect(() => {
    const timer = setInterval(() => setLeft(secondsUntil(iso)), 1000);
    return () => clearInterval(timer);
  }, [iso]);
  return left;
}

/**
 * Claim a reward at the counter: confirm, get a 4-digit code (the API locks
 * the points), then follow the code until the staff give or reject it. Opened
 * with `waiting`, it shows a code claimed earlier that still works.
 */
export function RewardClaimDialog({
  request,
  waiting,
  onClose,
}: {
  request?: ClaimRequest;
  waiting?: MyRedemption;
  /** `changed`: a code was made or settled, so the page should reload. */
  onClose: (changed: boolean) => void;
}) {
  const [claim, setClaim] = useState<MyRedemption | null>(waiting ?? null);
  const [problem, setProblem] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  // A double tap must not ask twice; the API would answer with the same code.
  const sending = useRef(false);

  const getCode = async () => {
    if (!request || sending.current) return;
    sending.current = true;
    setIsBusy(true);
    setProblem(null);
    try {
      setClaim(await claimReward(request.rewardCode));
    } catch (error) {
      setProblem(errorMessage(error, copy.failed));
    } finally {
      sending.current = false;
      setIsBusy(false);
    }
  };

  if (claim) {
    return (
      <CodeStep
        claim={claim}
        onUpdate={setClaim}
        onClose={() => onClose(true)}
      />
    );
  }
  if (!request) return null;

  return (
    <Modal
      title={copy.confirmTitle(request.reward)}
      icon="gift"
      closable
      onClose={() => onClose(false)}
      actions={
        <>
          <Button onClick={() => onClose(false)}>{copy.cancel}</Button>
          <Button variant="primary" disabled={isBusy} onClick={getCode}>
            {copy.confirm}
          </Button>
        </>
      }
    >
      <p className="m-0 text-[15px] text-muted">
        {copy.confirmBody(request.place, request.points, CODE_MINUTES)}
      </p>
      <p className="m-0 text-sm font-semibold">{copy.atCounter}</p>
      {problem && (
        <p role="alert" className="m-0 text-sm font-semibold text-unnotched">
          {problem}
        </p>
      )}
    </Modal>
  );
}

/** Follows a waiting code: the API moves it to given, rejected or expired. */
function useFollow(
  claim: MyRedemption,
  onUpdate: (claim: MyRedemption) => void,
) {
  const isWaiting = claim.status === "waiting";
  const code = claim.redemption_code;
  useEffect(() => {
    if (!isWaiting) return;
    let live = true;
    const timer = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      getRedemption(code).then(
        (next) => live && onUpdate(next),
        // A failed check is tried again on the next tick.
        () => {},
      );
    }, POLL_MS);
    return () => {
      live = false;
      clearInterval(timer);
    };
  }, [isWaiting, code, onUpdate]);
}

function CodeStep({
  claim,
  onUpdate,
  onClose,
}: {
  claim: MyRedemption;
  onUpdate: (claim: MyRedemption) => void;
  onClose: () => void;
}) {
  useFollow(claim, onUpdate);
  const left = useSecondsUntil(claim.expires_at);
  const overline = `${claim.reward_name} · ${claim.venue_name}`;

  if (claim.status !== "waiting") {
    return <Outcome claim={claim} overline={overline} onClose={onClose} />;
  }

  return (
    <Modal
      title={copy.codeTitle}
      overline={overline}
      closable
      onClose={onClose}
      actions={
        <Button variant="dark" onClick={onClose}>
          {copy.done}
        </Button>
      }
    >
      <div className="flex flex-col items-center gap-2 rounded-[10px] bg-ink px-5 py-6 text-paper">
        <span className="text-[13px] text-stone-light">{copy.codeLabel}</span>
        <b
          aria-label={claim.code.split("").join(" ")}
          className="font-mono text-5xl font-normal tracking-[.3em] text-volt"
        >
          {claim.code}
        </b>
        <span
          role="timer"
          aria-live="off"
          className="font-mono text-sm text-stone-light"
        >
          {left > 0 ? copy.expiresIn(clock(left)) : copy.expired}
        </span>
      </div>
      <div className="flex flex-col gap-2">
        <b className="text-sm">{copy.stepsTitle}</b>
        <ol className="m-0 flex list-decimal flex-col gap-1.5 pl-5 text-sm text-muted">
          {copy.steps.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ol>
        <p className="m-0 text-[13px] text-muted">{copy.returnNote}</p>
      </div>
    </Modal>
  );
}

/** Given, rejected, run out or cancelled: what the counter did. */
function Outcome({
  claim,
  overline,
  onClose,
}: {
  claim: MyRedemption;
  overline: string;
  onClose: () => void;
}) {
  const isGiven = claim.status === "given";
  const title = isGiven
    ? copy.givenTitle(claim.reward_name)
    : claim.status === "rejected"
      ? copy.rejectedTitle(reasons[claim.reject_reason ?? "other"])
      : claim.status === "cancelled"
        ? copy.cancelled
        : copy.expired;
  const body = isGiven
    ? copy.givenBody(claim.points)
    : claim.status === "rejected"
      ? copy.pointsBack(claim.points)
      : "";

  return (
    <Modal
      title={title}
      overline={overline}
      icon={isGiven ? "check" : "info"}
      closable
      onClose={onClose}
      actions={
        <Button variant="dark" onClick={onClose}>
          {copy.done}
        </Button>
      }
    >
      <p role="status" className="m-0 text-[15px] text-muted">
        {body || title}
      </p>
    </Modal>
  );
}
