"use client";

import { useEffect, useState } from "react";

import { Button } from "@/shared/components/dashboard/button";
import { Modal } from "@/shared/components/dashboard/modal";

import { dashboardContent } from "../../content";
import { CLAIM_MINUTES } from "../../mock/dashboard.dummydata";

const copy = dashboardContent.claim;

export type ClaimTarget = { reward: string; place: string; cost: number };

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/** Seconds left on the code, counting down once a second. */
function useSecondsLeft(total: number) {
  const [left, setLeft] = useState(total);
  useEffect(() => {
    const timer = setInterval(
      () => setLeft((value) => Math.max(0, value - 1)),
      1000,
    );
    return () => clearInterval(timer);
  }, []);
  return left;
}

/**
 * Claim a reward: confirm, then show the 4-digit code for the counter. Example
 * only: the code is fixed and nothing is sent anywhere.
 */
export function ClaimDialog({
  target,
  onClose,
}: {
  target: ClaimTarget;
  onClose: () => void;
}) {
  const [step, setStep] = useState<"confirm" | "code">("confirm");

  if (step === "confirm") {
    return (
      <Modal
        title={copy.confirmTitle(target.reward)}
        icon="gift"
        closable
        onClose={onClose}
        actions={
          <>
            <Button onClick={onClose}>{copy.cancel}</Button>
            <Button variant="primary" onClick={() => setStep("code")}>
              {copy.confirm}
            </Button>
          </>
        }
      >
        <p className="m-0 text-[15px] text-muted">
          {copy.confirmBody(target.place, target.cost, CLAIM_MINUTES)}
        </p>
        <p className="m-0 text-sm font-semibold">{copy.atCounter}</p>
      </Modal>
    );
  }

  return <CodeStep target={target} onClose={onClose} />;
}

function CodeStep({
  target,
  onClose,
}: {
  target: ClaimTarget;
  onClose: () => void;
}) {
  const left = useSecondsLeft(CLAIM_MINUTES * 60);

  return (
    <Modal
      title={copy.codeTitle}
      overline={`${target.reward} · ${target.place}`}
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
          aria-label={copy.exampleCode.split("").join(" ")}
          className="font-mono text-5xl font-normal tracking-[.3em] text-volt"
        >
          {copy.exampleCode}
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
