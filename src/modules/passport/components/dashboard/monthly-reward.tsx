"use client";

import { Badge } from "@/shared/components/dashboard/badges";
import { Card, Overline } from "@/shared/components/dashboard/card";

import { homeContent } from "../../content";
import { getReward } from "../../lib/api";
import { monthName } from "../../lib/format";
import { useLoad } from "../../lib/use-load";
import { LoadError, Loading } from "../states";

const copy = homeContent.reward;

/** This month's free-food reward and how close it is (GET /me/reward). */
export function MonthlyReward() {
  const { data: reward, error, reload } = useLoad(getReward);
  if (!reward) {
    return (
      <Card className="min-h-40 p-5">
        {error ? <LoadError onRetry={reload} /> : <Loading />}
      </Card>
    );
  }
  const done = Math.min(reward.new_cafes, reward.new_cafes_needed);
  return (
    <Card className="gap-2.5 p-5">
      <span className="flex items-center justify-between gap-3">
        <Overline>{copy.kickerFor(monthName(reward.month))}</Overline>
        {reward.qualifies_for_reward && (
          <Badge tone="volt">{copy.unlocked}</Badge>
        )}
      </span>
      <b className="text-base">{copy.title(reward.reward_amount_rupees)}</b>
      <span className="flex gap-1.5" aria-hidden="true">
        {Array.from({ length: reward.new_cafes_needed }, (_, index) => (
          <i
            key={index}
            className={`block h-2 flex-1 rounded ${index < done ? "bg-ink" : "bg-block"}`}
          />
        ))}
      </span>
      <span className="text-[13px] text-muted">
        {copy.progressLabel(done, reward.new_cafes_needed)}
        {!reward.qualifies_for_reward &&
          ` · ${copy.toGo(reward.new_cafes_needed - done)}`}
      </span>
      <span className="text-[13px] text-muted">
        {copy.rule(reward.new_cafes_needed)}
      </span>
    </Card>
  );
}
