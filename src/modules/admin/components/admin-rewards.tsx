"use client";

import { useCallback, useState } from "react";

import { Button } from "@/shared/components/ui/button";

import { adminContent, adminSectionByKey } from "../content";
import { adminApi, type AdminReward } from "../lib/api";
import { useAdminQuery } from "../lib/use-admin-query";
import { AdminPageHeader } from "./admin-page-header";
import {
  LoadState,
  Pager,
  Panel,
  Pill,
  SelectBox,
  formatDateTime,
} from "./admin-ui";
import { useAdminAction } from "./use-admin-action";
import { useCan } from "./use-can";

const copy = adminContent.rewards;
/** The API's limit for a turn-down note, which the venue reads. */
export const MAX_REVIEW_NOTE = 300;

/**
 * Rewards venues suggest, for the team to approve or turn down, and (for people
 * who can edit venues) venues asking for rewards to be switched on.
 */
export function AdminRewards() {
  const { label, description } = adminSectionByKey("rewards");
  const canEditVenues = useCan()("venues", "edit");
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("pending");
  const fetcher = useCallback(
    () => adminApi.rewards({ page, size: 20, status }),
    [page, status],
  );
  const { data, error, refresh } = useAdminQuery(fetcher);

  return (
    <>
      <AdminPageHeader title={label} description={description} />
      {canEditVenues && <AccessRequests onChanged={refresh} />}
      <div className="mb-4">
        <SelectBox
          label={copy.status}
          value={status}
          options={copy.statusOptions}
          onChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
        />
      </div>
      {!data ? (
        <LoadState error={error} onRetry={refresh} />
      ) : data.items.length === 0 ? (
        <p className="py-10 text-center text-muted">{copy.empty}</p>
      ) : (
        <>
          <ul className="grid gap-3">
            {data.items.map((reward) => (
              <li key={reward.reward_code}>
                <RewardCard
                  reward={reward}
                  canSwitchVenue={canEditVenues}
                  onChanged={refresh}
                />
              </li>
            ))}
          </ul>
          <Pager
            page={data.page}
            pages={data.pages}
            total={data.total}
            onPage={setPage}
          />
        </>
      )}
    </>
  );
}

/** Venues that asked for rewards, oldest first, to switch them on. */
function AccessRequests({ onChanged }: { onChanged: () => void }) {
  const [page, setPage] = useState(1);
  const fetcher = useCallback(
    () => adminApi.rewardsAccessRequests({ page, size: 10 }),
    [page],
  );
  const { data, error, refresh } = useAdminQuery(fetcher);
  const action = useAdminAction();

  const switchOn = (code: string, venue: string) => {
    if (!window.confirm(copy.confirmOn(venue))) return;
    void action.run(
      () => adminApi.setVenueRewards(code, true),
      () => {
        refresh();
        onChanged();
      },
    );
  };

  return (
    <Panel className="mb-6 grid gap-3 p-5">
      <h2 className="font-display text-lg">{copy.requestsTitle}</h2>
      {!data ? (
        <LoadState error={error} onRetry={refresh} />
      ) : data.items.length === 0 ? (
        <p className="text-sm text-muted">{copy.requestsEmpty}</p>
      ) : (
        <>
          <ul className="grid gap-2">
            {data.items.map((row) => (
              <li
                key={row.venue_code}
                className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-2 first:border-t-0 first:pt-0"
              >
                <span>
                  <b>{row.venue_name}</b>
                  <span className="block text-sm text-muted">
                    {row.venue_code} · {copy.asked}{" "}
                    {formatDateTime(row.access_requested_at)}
                  </span>
                </span>
                <Button
                  size="sm"
                  variant="dark"
                  disabled={action.busy}
                  onClick={() => switchOn(row.venue_code, row.venue_name)}
                >
                  {copy.switchOn}
                </Button>
              </li>
            ))}
          </ul>
          <Pager
            page={data.page}
            pages={data.pages}
            total={data.total}
            onPage={setPage}
          />
        </>
      )}
      {action.message && (
        <p role="alert" className="text-sm font-semibold">
          {action.message}
        </p>
      )}
    </Panel>
  );
}

function RewardCard({
  reward,
  canSwitchVenue,
  onChanged,
}: {
  reward: AdminReward;
  canSwitchVenue: boolean;
  onChanged: () => void;
}) {
  const action = useAdminAction();
  const [problem, setProblem] = useState<string | null>(null);
  const canReview = useCan()("rewards", "edit");
  const reviewable = canReview && reward.status === "pending";
  const venue = reward.venue_name;

  const approve = () => {
    if (!window.confirm(copy.confirmApprove(reward.name, venue))) return;
    void action.run(
      () => adminApi.approveReward(reward.reward_code),
      onChanged,
    );
  };
  const turnDown = () => {
    const note = window.prompt(copy.turnDownPrompt(reward.name, venue));
    if (note === null) return;
    const text = note.trim().slice(0, MAX_REVIEW_NOTE);
    setProblem(text ? null : copy.noteNeeded);
    if (!text) return;
    void action.run(
      () => adminApi.turnDownReward(reward.reward_code, text),
      onChanged,
    );
  };
  const switchVenue = () => {
    const on = !reward.venue_rewards_enabled;
    if (!window.confirm(on ? copy.confirmOn(venue) : copy.confirmOff(venue)))
      return;
    void action.run(
      () => adminApi.setVenueRewards(reward.venue_code, on),
      onChanged,
    );
  };

  return (
    <Panel className="grid gap-4 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <b className="font-display text-xl">{reward.name}</b>
          <p className="text-sm text-muted">
            {venue} · {reward.venue_code} · {reward.reward_code}
          </p>
        </div>
        <Pill
          tone={
            reward.status === "live"
              ? "good"
              : reward.status === "rejected"
                ? "warn"
                : "plain"
          }
        >
          {copy.statusLabel[reward.status]}
        </Pill>
      </div>
      <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
        <Fact
          label={copy.needs}
          value={copy.points(reward.points_needed, reward.visits_needed)}
        />
        <Fact
          label={copy.cost}
          value={
            reward.cost_rupees == null ? "" : copy.rupees(reward.cost_rupees)
          }
        />
        <Fact
          label={copy.dailyLimit}
          value={
            reward.daily_limit == null
              ? copy.noLimit
              : String(reward.daily_limit)
          }
        />
        <Fact label={copy.sent} value={formatDateTime(reward.sent_at)} />
        {reward.note && <Fact label={copy.note} value={reward.note} />}
        {reward.reviewed_at && (
          <Fact
            label={copy.reviewed}
            value={formatDateTime(reward.reviewed_at)}
          />
        )}
        {reward.review_note && (
          <Fact label={copy.reviewNote} value={reward.review_note} />
        )}
        {reward.status === "live" && (
          <>
            <Fact
              label={copy.onNow}
              value={reward.is_on ? copy.yes : copy.no}
            />
            <Fact label={copy.given} value={String(reward.given_this_month)} />
          </>
        )}
        <Fact
          label={copy.venueRewards}
          value={reward.venue_rewards_enabled ? copy.venueOn : copy.venueOff}
        />
      </dl>
      {(reviewable || canSwitchVenue) && (
        <div className="flex flex-wrap gap-3">
          {reviewable && (
            <>
              <Button
                size="sm"
                variant="dark"
                disabled={action.busy}
                onClick={approve}
              >
                {copy.approve}
              </Button>
              <Button
                size="sm"
                variant="danger"
                disabled={action.busy}
                onClick={turnDown}
              >
                {copy.turnDown}
              </Button>
            </>
          )}
          {canSwitchVenue && (
            <Button size="sm" disabled={action.busy} onClick={switchVenue}>
              {reward.venue_rewards_enabled ? copy.switchOff : copy.switchOn}
            </Button>
          )}
        </div>
      )}
      {(action.message ?? problem) && (
        <p role="alert" className="text-sm font-semibold">
          {action.message ?? problem}
        </p>
      )}
    </Panel>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-muted">{label}</dt>
      <dd className="break-words">{value || adminContent.emptyValue}</dd>
    </div>
  );
}
