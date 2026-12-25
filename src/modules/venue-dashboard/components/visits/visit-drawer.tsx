"use client";

import { content } from "../../content";
import { useAction } from "../../hooks/use-action";
import { useToast } from "@/shared/components/dashboard/toast";
import { copyText } from "../../lib/browser-actions";
import { formatDay, formatTimeSeconds } from "../../lib/format";
import { visitKind } from "../../lib/visits";
import { venueData } from "../../services/venue-data.service";
import type { VisitRecord } from "../../types";
import { Badge, KeyValues } from "@/shared/components/dashboard/badges";
import { Button } from "@/shared/components/dashboard/button";
import { Drawer } from "@/shared/components/dashboard/drawer";

const copy = content.visits;

/** Everything about one row of the history. */
export function VisitDrawer({
  visit,
  onClose,
}: {
  visit: VisitRecord;
  onClose: () => void;
}) {
  const toast = useToast();
  const { run, isBusy } = useAction();
  const labels = copy.drawer;
  const kind = visitKind(visit);
  const summary =
    kind === "Reward claimed"
      ? labels.rewardClaimed
      : kind === "Reward given"
        ? labels.rewardGiven
        : kind === "Not counted"
          ? labels.notCounted(visit.detail.replace(/\.$/, ""))
          : visit.status === "In review"
            ? labels.inReview
            : labels.counted(visit.guestId);
  return (
    <Drawer
      label={labels.label(visit.reference)}
      title={
        <>
          {labels.title}{" "}
          <span className="font-mono font-normal">{visit.reference}</span>
        </>
      }
      onClose={onClose}
    >
      <Badge tone={content.visitKindTones[kind]} className="self-start">
        {kind}
      </Badge>
      <span className="text-[15px]">{summary}</span>
      <KeyValues
        items={[
          {
            label: labels.notch,
            value: visit.notchNumber ?? copy.noNotch,
            mono: true,
          },
          {
            label: labels.received,
            value: labels.receivedValue(
              formatDay(visit.receivedAt),
              formatTimeSeconds(visit.receivedAt),
            ),
            mono: true,
          },
          { label: labels.guest, value: visit.guestId, mono: true },
          { label: labels.code, value: visit.code, mono: true },
          { label: labels.window, value: visit.codeWindow },
          { label: labels.counter, value: visit.counterName },
          { label: labels.reference, value: visit.reference, mono: true },
        ]}
      />
      <span className="text-[13px] text-muted">{labels.note}</span>
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          icon="copy"
          onClick={async () => {
            const copied = await copyText(visit.reference);
            toast(copied ? content.common.copied : content.common.copyFailed);
          }}
        >
          {labels.copy}
        </Button>
        <Button
          size="sm"
          icon="flag"
          disabled={isBusy}
          onClick={() =>
            run(() => venueData.reportVisit(visit.reference), labels.reported)
          }
        >
          {labels.report}
        </Button>
      </div>
    </Drawer>
  );
}
