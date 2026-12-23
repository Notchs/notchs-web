"use client";

import { useEffect, useEffectEvent, useState, type ReactNode } from "react";

import { content } from "../../content";
import { useCountdown } from "../../hooks/use-countdown";
import type { Redemption, RejectReason } from "../../types";
import { Badge } from "@/shared/components/dashboard/badges";
import { Button } from "@/shared/components/dashboard/button";
import { Card, Overline } from "@/shared/components/dashboard/card";
import { Chip } from "@/shared/components/dashboard/controls";
import { Icon } from "@/shared/components/dashboard/icon";

const copy = content.verify;
/** How long a code works, for the bar under the countdown. */
const CODE_SECONDS = 600;

/** A valid code: what to hand over, then confirm or reject. */
export function RedemptionCard({
  redemption,
  busy,
  onConfirm,
  onReject,
  onExpired,
}: {
  redemption: Redemption;
  busy: boolean;
  onConfirm: () => void;
  onReject: (reason: RejectReason) => void;
  onExpired: () => void;
}) {
  const { seconds, label } = useCountdown(redemption.expiresAt);
  const [reason, setReason] = useState<RejectReason | null>(null);
  const { points, balance, balanceAfter } = redemption;

  const expire = useEffectEvent(onExpired);
  const isOver = seconds === 0;
  useEffect(() => {
    if (isOver) expire();
  }, [isOver]);

  return (
    <Card className="gap-0 overflow-hidden p-0">
      <div className="flex flex-wrap items-center gap-3.5 border-b border-line px-5 py-4.5 sm:px-6">
        <span className="grid size-13 flex-none place-items-center rounded-[10px] bg-ink text-paper">
          <Icon name="users" size={22} />
        </span>
        <span className="flex min-w-40 flex-1 flex-col gap-0.5">
          <b className="font-mono text-lg">{redemption.guestId}</b>
          <span className="text-sm text-muted">
            {copy.customerLine(
              redemption.visitNumber,
              redemption.customerSince,
            )}
          </span>
        </span>
        <Badge tone="volt">{copy.valid}</Badge>
      </div>

      <div className="flex flex-col gap-4 px-5 py-4.5 sm:px-6 sm:py-5.5">
        <div className="flex flex-col gap-1">
          <Overline className="text-xs">{copy.give}</Overline>
          <span className="font-display text-[26px] leading-[1.1] tracking-[-.02em] sm:text-[34px]">
            {redemption.item}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Fact
            label={copy.pointsLocked}
            value={copy.points(points)}
            foot={copy.balance(balance, balanceAfter)}
          />
          <Fact
            label={copy.expiresIn}
            value={label}
            foot={
              <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-ink/12">
                <i
                  className="block h-full bg-ink"
                  style={{
                    width: `${Math.min(100, (100 * seconds) / CODE_SECONDS)}%`,
                  }}
                />
              </span>
            }
          />
          <div className="max-sm:hidden">
            <Fact
              label={copy.cityRank}
              value={copy.notAffected}
              foot={copy.onlyVenue}
            />
          </div>
        </div>

        {reason === null ? (
          <div className="flex flex-wrap gap-3">
            <Button
              variant="primary"
              size="lg"
              className="flex-[2_1_240px]"
              disabled={busy}
              onClick={onConfirm}
            >
              {copy.confirm}
            </Button>
            <Button
              variant="danger"
              size="lg"
              className="flex-[1_1_140px]"
              disabled={busy}
              onClick={() => setReason("stock")}
            >
              {copy.reject}
            </Button>
          </div>
        ) : (
          <fieldset className="m-0 flex flex-col gap-3 rounded-xl border-[1.5px] border-unnotched p-4">
            <legend className="px-1 text-[15px] font-bold">
              {copy.rejectTitle}
            </legend>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(copy.reasons) as RejectReason[]).map((key) => (
                <Chip
                  key={key}
                  selected={reason === key}
                  className="h-10 px-3.5 text-sm"
                  onClick={() => setReason(key)}
                >
                  {copy.reasons[key]}
                </Chip>
              ))}
            </div>
            <span className="text-sm text-muted">
              {copy.rejectNote(points)}
            </span>
            <div className="flex flex-wrap gap-2.5">
              <Button
                variant="dangerSolid"
                disabled={busy}
                onClick={() => onReject(reason)}
              >
                {copy.rejectConfirm}
              </Button>
              <Button disabled={busy} onClick={() => setReason(null)}>
                {copy.back}
              </Button>
            </div>
          </fieldset>
        )}
      </div>
    </Card>
  );
}

function Fact({
  label,
  value,
  foot,
}: {
  label: string;
  value: string;
  foot: ReactNode;
}) {
  return (
    <div className="flex h-full flex-col gap-1 rounded-xl bg-block p-3.5">
      <span className="text-[13px] text-muted">{label}</span>
      <b className="font-mono text-base tabular-nums sm:text-lg">{value}</b>
      <span className="text-xs text-muted">{foot}</span>
    </div>
  );
}
