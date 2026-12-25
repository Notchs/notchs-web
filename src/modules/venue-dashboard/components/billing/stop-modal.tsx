"use client";

import { useState } from "react";

import { content } from "../../content";
import { useSession } from "../../hooks/use-session";
import { useToast } from "@/shared/components/dashboard/toast";
import { formatNumber } from "../../lib/format";
import type { PlanChoice, PlanOffer } from "../../types";
import { Button } from "@/shared/components/dashboard/button";
import { Chip } from "@/shared/components/dashboard/controls";
import { Modal } from "@/shared/components/dashboard/modal";

const copy = content.billing.stop;

/** Two steps: what stopping does, then why, with one offer to stay. */
export function StopModal({
  offer,
  busy,
  onClose,
  onChoose,
}: {
  offer: PlanOffer;
  busy: boolean;
  onClose: () => void;
  onChoose: (plan: PlanChoice) => void;
}) {
  const toast = useToast();
  const venue = useSession().data?.session.venueName ?? "";
  const [step, setStep] = useState<1 | 2>(1);
  const [reason, setReason] = useState<string | null>(null);
  const help = reason ? copy.offers[reason] : undefined;

  // Keys keep each button its own between steps, so none turns into another.
  const keep = (
    <Button key="keep" variant="primary" onClick={onClose}>
      {copy.keep}
    </Button>
  );

  if (step === 1) {
    return (
      <Modal
        title={copy.effectsTitle}
        overline={copy.step(1)}
        onClose={onClose}
        actions={
          <>
            {keep}
            <Button key="next" onClick={() => setStep(2)}>
              {copy.next}
            </Button>
          </>
        }
      >
        {copy
          .effects(
            venue,
            formatNumber(offer.soFar.guestsWithPoints),
            formatNumber(offer.soFar.pointsHeld),
          )
          .map((effect) => (
            <div
              key={effect.title}
              className="flex flex-col gap-0.5 rounded-xl bg-block px-3.5 py-3"
            >
              <b className="text-[15px]">{effect.title}</b>
              <span className="text-sm text-muted">{effect.body}</span>
            </div>
          ))}
      </Modal>
    );
  }

  return (
    <Modal
      title={copy.whyTitle}
      overline={`${copy.step(2)} · ${content.common.optional}`}
      onClose={onClose}
      actions={
        <>
          <Button
            key="back"
            variant="text"
            className="mr-auto"
            onClick={() => setStep(1)}
          >
            {copy.back}
          </Button>
          {keep}
          <Button
            key="stop"
            variant="danger"
            disabled={busy}
            onClick={() => onChoose("stop")}
          >
            {copy.cta}
          </Button>
        </>
      }
    >
      <div className="flex flex-wrap gap-2">
        {copy.reasons.map((item) => (
          <Chip
            key={item.key}
            selected={reason === item.key}
            className="h-10 px-3 font-semibold"
            onClick={() => setReason(item.key)}
          >
            {item.label}
          </Chip>
        ))}
      </div>
      {help && (
        <div className="flex flex-col items-start gap-2.5 rounded-xl bg-block px-3.5 py-3 text-sm">
          <span>
            <b>{help.title}</b> {help.body}
          </span>
          <Button
            size="sm"
            className="bg-card text-sm"
            disabled={busy}
            onClick={() => {
              if (help.plan) {
                onChoose(help.plan);
                return;
              }
              toast(copy.booked);
              onClose();
            }}
          >
            {help.cta}
          </Button>
        </div>
      )}
      <span className="text-xs text-muted">
        {copy.note(offer.trial.endsOn)}
      </span>
    </Modal>
  );
}
