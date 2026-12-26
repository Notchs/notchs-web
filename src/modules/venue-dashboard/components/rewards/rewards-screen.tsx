"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";

import { cn } from "@/shared/lib/cn";

import { content, pageTitles } from "../../content";
import { useAction } from "../../hooks/use-action";
import { useCan } from "../../hooks/use-can";
import { useSession } from "../../hooks/use-session";
import { useRewards } from "../../hooks/use-venue-data";
import { formatNumber, formatRupees, formatWhen } from "../../lib/format";
import { venueData } from "../../services/venue-data.service";
import type { Reward, RewardsResponse } from "../../types";
import { VenuePage } from "../shell/venue-page";
import { Badge, type BadgeTone } from "@/shared/components/dashboard/badges";
import { Button } from "@/shared/components/dashboard/button";
import {
  Card,
  Grid,
  InkCard,
  Overline,
  SideGrid,
} from "@/shared/components/dashboard/card";
import { Toggle } from "@/shared/components/dashboard/controls";
import { MetricCard } from "@/shared/components/dashboard/metric-card";
import { QueryBoundary } from "../ui/query-boundary";
import { UnavailableBox } from "@/shared/components/dashboard/states";
import { SuggestRewardForm } from "./suggest-reward-form";

const copy = content.rewards;

export function RewardsScreen() {
  const query = useRewards();
  const can = useCan();
  const canSuggest = can("rewards", "create");
  const form = useRef<HTMLDivElement>(null);
  // A turned-down reward reopens in the form; the key starts it afresh.
  const [editing, setEditing] = useState<Reward | null>(null);

  const openForm = (reward: Reward | null) => {
    // Drawn first: without "create" the form is only there while editing.
    flushSync(() => setEditing(reward));
    form.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    form.current?.querySelector("input")?.focus({ preventScroll: true });
  };

  return (
    <VenuePage
      hiddenWhenOff
      title={pageTitles.rewards}
      scenarioPage="rewards"
      primary={
        query.data?.enabled &&
        canSuggest && (
          <Button variant="primary" size="sm" onClick={() => openForm(null)}>
            {copy.suggest}
          </Button>
        )
      }
    >
      <QueryBoundary query={query}>
        {(data) =>
          data.enabled ? (
            <>
              <Rules data={data} />
              <Metrics data={data} />
              <SideGrid width="400px">
                <section
                  aria-label={copy.listLabel}
                  className="flex min-w-0 flex-col gap-3"
                >
                  {data.rewards.map((reward) => (
                    <RewardCard
                      key={reward.id}
                      reward={reward}
                      data={data}
                      onChanged={query.refresh}
                      onEdit={() => openForm(reward)}
                    />
                  ))}
                </section>
                <div className="flex min-w-0 flex-col gap-4">
                  <div ref={form}>
                    {(editing ? can("rewards", "edit") : canSuggest) && (
                      <SuggestRewardForm
                        key={editing?.id ?? "new"}
                        from={editing}
                        pointsPerVisit={data.rules.pointsPerVisit}
                        onSent={() => {
                          setEditing(null);
                          query.refresh();
                        }}
                      />
                    )}
                  </div>
                  <Card className="gap-2.5 border-0 bg-block p-5">
                    <h2 className="m-0 text-[15px] font-semibold">
                      {copy.approvedTitle}
                    </h2>
                    <ul className="m-0 list-disc pl-4.5 text-sm leading-[1.55]">
                      {copy.approved.map((rule) => (
                        <li key={rule}>{rule}</li>
                      ))}
                    </ul>
                  </Card>
                </div>
              </SideGrid>
            </>
          ) : (
            <NotAvailable
              requestedAt={data.accessRequestedAt}
              onAsked={query.refresh}
            />
          )
        }
      </QueryBoundary>
    </VenuePage>
  );
}

function NotAvailable({
  requestedAt,
  onAsked,
}: {
  requestedAt: string | null;
  onAsked: () => void;
}) {
  const { run, isBusy } = useAction();
  const canAsk = useCan()("rewards", "create");
  return (
    <UnavailableBox
      badge={<Badge tone="line">{copy.unavailableBadge}</Badge>}
      title={copy.unavailableTitle}
      body={copy.unavailableBody}
    >
      {requestedAt ? (
        <p role="status" className="m-0 text-sm font-semibold">
          {copy.accessRequested(formatWhen(requestedAt))}
        </p>
      ) : canAsk ? (
        <Button
          variant="dark"
          disabled={isBusy}
          onClick={async () => {
            if (
              await run(venueData.requestRewardsAccess, copy.earlyAccessDone)
            ) {
              onAsked();
            }
          }}
        >
          {copy.earlyAccess}
        </Button>
      ) : null}
    </UnavailableBox>
  );
}

function Rules({ data }: { data: RewardsResponse }) {
  const venue = useSession().data?.session.venueName ?? "";
  const rules = [
    { value: `+${data.rules.pointsPerVisit}`, text: copy.perVisit },
    {
      value: copy.perDay(data.rules.visitsPerDay),
      text: copy.perDayNote(data.rules.visitsPerDay),
    },
    { value: copy.free, text: copy.freeNote(venue) },
  ];
  return (
    <InkCard className="gap-3 px-5 py-4.5">
      <Overline className="text-xs text-stone-light">
        {copy.rulesTitle}
      </Overline>
      <div className="flex flex-wrap gap-x-8 gap-y-3">
        {rules.map((rule) => (
          <span key={rule.text} className="flex items-baseline gap-2.5">
            <b className="flex-none font-display text-[22px] tracking-[-.02em] text-volt">
              {rule.value}
            </b>
            <span className="text-sm">{rule.text}</span>
          </span>
        ))}
      </div>
    </InkCard>
  );
}

function Metrics({ data }: { data: RewardsResponse }) {
  const labels = copy.metrics;
  return (
    <Grid columns={5} className="gap-3">
      <MetricCard
        label={labels.live.label}
        foot={labels.live.foot}
        value={
          data.rewards.filter((row) => row.status === "live" && row.on).length
        }
      />
      <MetricCard
        label={labels.given.label(data.period)}
        foot={labels.given.foot(formatNumber(data.pointsSpent))}
        value={formatNumber(data.given)}
      />
      <MetricCard
        label={labels.earned.label(data.period)}
        foot={labels.earned.foot(
          formatNumber(data.visits),
          data.rules.pointsPerVisit,
        )}
        value={formatNumber(data.pointsEarned)}
      />
      <MetricCard
        label={labels.held.label}
        foot={labels.held.foot}
        value={formatNumber(data.pointsHeld)}
      />
      <MetricCard
        label={labels.close.label}
        foot={labels.close.foot}
        value={formatNumber(data.closeToReward)}
        className="max-sm:col-span-2"
      />
    </Grid>
  );
}

function statusOf(reward: Reward): { label: string; tone: BadgeTone } {
  if (reward.status === "pending") {
    return { label: copy.status.pending, tone: "ink" };
  }
  if (reward.status === "rejected") {
    return { label: copy.status.rejected, tone: "warn" };
  }
  return reward.on
    ? { label: copy.status.on, tone: "volt" }
    : { label: copy.status.paused, tone: "soft" };
}

function RewardCard({
  reward,
  data,
  onChanged,
  onEdit,
}: {
  reward: Reward;
  data: RewardsResponse;
  onChanged: () => void;
  onEdit: () => void;
}) {
  const { run } = useAction();
  const canEdit = useCan()("rewards", "edit");
  const { label, tone } = statusOf(reward);
  const isLive = reward.status === "live";
  const line = [
    copy.line(reward.points, reward.visitsNeeded),
    isLive
      ? reward.switchedAt &&
        copy.switched(reward.on, formatWhen(reward.switchedAt))
      : reward.status === "pending"
        ? reward.cost != null && copy.cost(formatRupees(reward.cost))
        : copy.sent(formatWhen(reward.sentAt)),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <Card role="article" className="gap-3.5 p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-3.5">
        <span
          aria-hidden="true"
          className="grid size-12 flex-none place-items-center rounded-xl bg-block font-display text-lg max-sm:hidden"
        >
          {reward.name
            .replace(/^Free /i, "")
            .charAt(0)
            .toUpperCase()}
        </span>
        <span className="flex min-w-40 flex-1 flex-col gap-0.5">
          <b className="text-[17px]">{reward.name}</b>
          <span className="text-[13px] text-muted">{line}</span>
        </span>
        <Badge tone={tone}>{label}</Badge>
        {isLive && canEdit && (
          <Toggle
            checked={reward.on}
            label={copy.switchLabel(reward.name)}
            onChange={async (on) => {
              if (await run(() => venueData.setRewardOn(reward.id, on))) {
                onChanged();
              }
            }}
          />
        )}
      </div>

      {isLive && (
        <div className="flex flex-wrap gap-x-6 gap-y-1.5 border-t border-line pt-3 text-[13px] text-muted">
          <span>
            <b className="font-mono font-normal text-ink">{reward.given}</b>{" "}
            {copy.given(data.period)}
          </span>
          {reward.cost != null && (
            <span>
              <b className="font-mono font-normal text-ink">
                {formatRupees(reward.cost)}
              </b>{" "}
              {copy.costEach}
            </span>
          )}
          {reward.dailyLimit != null && (
            <span>{copy.limit(reward.dailyLimit)}</span>
          )}
          <span>{reward.on ? copy.claimable : copy.hidden}</span>
        </div>
      )}

      {reward.status === "pending" && (
        <ol
          aria-label={copy.progressLabel}
          className="m-0 flex list-none flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-line p-0 pt-3 text-[13px]"
        >
          {copy.progress(formatWhen(reward.sentAt)).map((step, index) => (
            <li
              key={step}
              className={cn(
                "flex items-center gap-1.5",
                index === 1 && "font-semibold",
                index === 2 && "text-muted",
              )}
            >
              {index < 2 && (
                <span
                  className={cn(
                    "size-2 flex-none rounded-full bg-ink",
                    index === 1 && "bg-volt shadow-[0_0_0_1.5px_var(--ink)]",
                  )}
                />
              )}
              {step}
            </li>
          ))}
        </ol>
      )}

      {reward.status === "rejected" && (
        <div className="flex flex-col items-start gap-2.5 border-t border-line pt-3">
          <span className="text-sm">
            <b className="text-unnotched">{copy.team}</b> “{reward.reviewNote}”
          </span>
          {canEdit && (
            <Button size="sm" className="text-sm" onClick={onEdit}>
              {copy.editAgain}
            </Button>
          )}
        </div>
      )}
    </Card>
  );
}
