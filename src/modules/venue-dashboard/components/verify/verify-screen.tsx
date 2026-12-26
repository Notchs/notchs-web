"use client";

import { useEffect, useState } from "react";

import { venueRoutes } from "@/config/routes";
import { ApiError } from "@/shared/lib/api-client";

import { content, pageTitles } from "../../content";
import { useAction } from "../../hooks/use-action";
import { useCan } from "../../hooks/use-can";
import { useSession } from "../../hooks/use-session";
import { useRedemptions } from "../../hooks/use-venue-data";
import { formatTime } from "../../lib/format";
import { venueData } from "../../services/venue-data.service";
import type {
  CodeCheck,
  Redemption,
  RedemptionsResponse,
  RejectReason,
} from "../../types";
import { VenuePage } from "../shell/venue-page";
import { Badge } from "@/shared/components/dashboard/badges";
import { Button } from "@/shared/components/dashboard/button";
import {
  Card,
  InkCard,
  SectionHead,
  SideGrid,
} from "@/shared/components/dashboard/card";
import { Icon } from "@/shared/components/dashboard/icon";
import { QueryBoundary } from "../ui/query-boundary";
import { CODE_LENGTH, CodeEntry } from "./code-entry";
import { RedemptionCard } from "./redemption-card";
import { SectionLink } from "../ui/section-link";

const copy = content.verify;

type Stage =
  | { name: "entry"; problem?: "short" | CodeCheck }
  | { name: "found"; redemption: Redemption }
  | { name: "given"; redemption: Redemption }
  | { name: "rejected"; redemption: Redemption; reason: RejectReason };

export function VerifyScreen() {
  const query = useRedemptions();
  const canCheck = useCan()("redemptions", "edit");
  return (
    <VenuePage
      title={pageTitles.verify}
      scenarioPage="verify"
      actions={
        <Badge tone="ink" className="max-sm:hidden">
          {copy.counterMode}
        </Badge>
      }
    >
      <QueryBoundary query={query}>
        {(data) =>
          canCheck ? (
            <VerifyBody data={data} onChanged={query.refresh} />
          ) : (
            <TodayList redemptions={data.redemptions} />
          )
        }
      </QueryBoundary>
    </VenuePage>
  );
}

function VerifyBody({
  data,
  onChanged,
}: {
  data: RedemptionsResponse;
  onChanged: () => void;
}) {
  const { data: sessionData, refresh: refreshSession } = useSession();
  const { run, isBusy } = useAction();
  const [code, setCode] = useState("");
  const [stage, setStage] = useState<Stage>({ name: "entry" });

  // The menu badge comes from the login; this list is newer, so it catches up
  // (also after a code is given or rejected, which loads the list again).
  const badgeCount = sessionData?.waitingCodes;
  useEffect(() => {
    if (badgeCount !== undefined && badgeCount !== data.waitingCount) {
      refreshSession();
    }
  }, [badgeCount, data.waitingCount, refreshSession]);

  const check = () =>
    run(async () => {
      if (code.length < CODE_LENGTH) {
        setStage({ name: "entry", problem: "short" });
        return;
      }
      const result = await venueData.checkCode(code);
      setStage(
        result.result === "valid"
          ? { name: "found", redemption: result.redemption }
          : { name: "entry", problem: result },
      );
    });

  /**
   * Saves the decision, then updates the list (and with it the badge). A
   * code that ran out or was settled elsewhere (another phone, another tab)
   * goes back to the entry; the toast says why.
   */
  const settle = async (save: () => Promise<void>, next: Stage) => {
    let isClosed = false;
    const saved = await run(async () => {
      try {
        await save();
      } catch (error) {
        isClosed =
          error instanceof ApiError &&
          (error.status === 409 || error.status === 404);
        throw error;
      }
    });
    onChanged();
    if (saved) setStage(next);
    else if (isClosed) reset();
  };

  const reset = () => {
    setCode("");
    setStage({ name: "entry" });
  };

  return (
    <SideGrid width="400px">
      <div className="flex min-w-0 flex-col gap-4">
        {stage.name === "entry" && (
          <>
            <CodeEntry
              code={code}
              busy={isBusy}
              invalid={stage.problem != null}
              hint={
                data.exampleCodes.length > 1
                  ? copy.example(data.exampleCodes)
                  : undefined
              }
              onChange={(next) => {
                setCode(next);
                setStage({ name: "entry" });
              }}
              onSubmit={check}
            />
            {stage.problem && (
              <Problem
                problem={stage.problem}
                code={code}
                venue={sessionData?.session.venueName ?? ""}
              />
            )}
          </>
        )}

        {stage.name === "found" && (
          <RedemptionCard
            redemption={stage.redemption}
            busy={isBusy}
            onExpired={() =>
              setStage({
                name: "entry",
                problem: { result: "expired", redemption: stage.redemption },
              })
            }
            onConfirm={() =>
              settle(() => venueData.confirmRedemption(stage.redemption.id), {
                name: "given",
                redemption: stage.redemption,
              })
            }
            onReject={(reason) =>
              settle(
                () => venueData.rejectRedemption(stage.redemption.id, reason),
                { name: "rejected", redemption: stage.redemption, reason },
              )
            }
          />
        )}

        {stage.name === "given" && (
          <InkCard role="status" className="items-start gap-3 p-6 sm:p-7">
            <span className="grid size-12 place-items-center rounded-xl bg-volt text-ink">
              <Icon name="check" size={26} />
            </span>
            <span className="font-display text-2xl leading-[1.15] tracking-[-.02em] sm:text-[26px]">
              {copy.givenTitle(stage.redemption.item)}
            </span>
            <span className="text-[15px] text-stone-light">
              {copy.givenBody(stage.redemption.id, stage.redemption.points)}
            </span>
            <Button variant="volt" onClick={reset}>
              {copy.next}
            </Button>
          </InkCard>
        )}

        {stage.name === "rejected" && (
          <Card role="status" className="gap-2.5 p-5">
            <b className="text-lg">
              {copy.rejectedTitle(copy.reasons[stage.reason])}
            </b>
            <span className="text-[15px] text-muted">
              {copy.rejectedBody(stage.redemption.points)}
            </span>
            <span className="flex flex-wrap gap-2.5">
              <SectionLink href={venueRoutes.rewards}>{copy.pause}</SectionLink>
              <Button onClick={reset}>{copy.next}</Button>
            </span>
          </Card>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-4">
        <TodayList redemptions={data.redemptions} />
        <Card className="gap-3 border-0 bg-block p-5">
          <SectionHead title={copy.howTitle} />
          <ol className="m-0 flex list-decimal flex-col gap-1.5 pl-5 text-sm leading-[1.55]">
            {copy.how.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </Card>
      </div>
    </SideGrid>
  );
}

function Problem({
  problem,
  code,
  venue,
}: {
  problem: "short" | CodeCheck;
  code: string;
  venue: string;
}) {
  let title: string = copy.short;
  let body = "";
  if (problem !== "short" && problem.result === "expired") {
    const { redemption } = problem;
    title = copy.expiredTitle(
      redemption.code,
      formatTime(redemption.expiresAt),
    );
    body = copy.expiredBody(redemption.points);
  } else if (problem !== "short") {
    title = copy.unknownTitle(code, venue);
    body = copy.unknownBody;
  }
  return (
    <div
      role="alert"
      className="flex flex-col gap-2 rounded-[10px] bg-card p-5 shadow-[inset_0_0_0_1.5px_var(--unnotched)] max-sm:-order-1"
    >
      <b className="text-[17px] text-unnotched">{title}</b>
      {body && <span className="text-[15px] text-muted">{body}</span>}
    </div>
  );
}

function TodayList({ redemptions }: { redemptions: Redemption[] }) {
  return (
    <Card className="gap-2 p-5">
      <SectionHead title={copy.todayTitle} />
      {redemptions.length === 0 && (
        <span className="text-sm text-muted">{copy.todayEmpty}</span>
      )}
      <div className="flex flex-col divide-y divide-line border-t border-line">
        {redemptions.map((row) => {
          const { label, tone } = copy.statuses[row.status];
          const note =
            row.status === "rejected" && row.rejectReason
              ? `${copy.reasons[row.rejectReason]} · ${copy.notes.rejected()}`
              : copy.notes[row.status](row.points);
          return (
            <div key={row.id} className="flex items-start gap-3 py-3">
              <span className="w-10.5 flex-none pt-0.5 font-mono text-[13px] text-muted">
                {formatTime(row.at)}
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <b className="text-sm">
                  <span className="font-mono font-normal">{row.guestId}</span> ·{" "}
                  {row.item}
                </b>
                <span className="text-[13px] text-muted">{note}</span>
              </span>
              <Badge tone={tone}>{label}</Badge>
            </div>
          );
        })}
      </div>
      <SectionLink
        variant="text"
        size="sm"
        className="self-start text-sm"
        href={venueRoutes.visits}
      >
        {copy.all}
      </SectionLink>
    </Card>
  );
}
