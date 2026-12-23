"use client";

import { useCallback, useState } from "react";

import { adminContent, adminSectionByKey } from "../content";
import { adminApi, type AdminReward } from "../lib/api";
import { useAdminQuery } from "../lib/use-admin-query";
import { useAdmin } from "./admin-gate";
import { AdminPageHeader } from "./admin-page-header";
import {
  AdminButton,
  LoadState,
  Pager,
  Panel,
  Pill,
  SelectBox,
  formatDateTime,
} from "./admin-ui";
import { useAdminAction } from "./use-admin-action";

const copy = adminContent.rewards;

/**
 * Rewards venues suggest: reviewers approve or turn them down; admins also
 * switch rewards on for a venue. A reward reaches customers only once it is
 * approved, rewards are on at the venue, and the venue switches it on.
 */
export function AdminRewards() {
  const { label, description } = adminSectionByKey("rewards");
  const isAdmin = useAdmin().role === "admin";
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
      {isAdmin && <AccessRequests onChanged={refresh} />}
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
                  isAdmin={isAdmin}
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

/** Venues that asked for rewards: switch them on here (admins only). */
function AccessRequests({ onChanged }: { onChanged: () => void }) {
  const fetcher = useCallback(
    () => adminApi.rewardsAccessRequests({ page: 1, size: 50 }),
    [],
  );
  const { data, error, refresh } = useAdminQuery(fetcher);
  const action = useAdminAction();

  const switchOn = (venueCode: string, venueName: string) => {
    if (!window.confirm(copy.confirmSwitch(venueName, true))) return;
    void action.run(
      () => adminApi.switchVenueRewards(venueCode, true),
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
        <ul className="grid gap-2">
          {data.items.map((row) => (
            <li
              key={row.venue_code}
              className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-2"
            >
              <span>
                <b>{row.venue_name}</b>{" "}
                <span className="text-sm text-muted">
                  {row.venue_code} ·{" "}
                  {copy.askedOn(formatDateTime(row.access_requested_at))}
                </span>
              </span>
              <AdminButton
                tone="dark"
                disabled={action.busy}
                onClick={() => switchOn(row.venue_code, row.venue_name)}
              >
                {copy.switchOn}
              </AdminButton>
            </li>
          ))}
        </ul>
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
  isAdmin,
  onChanged,
}: {
  reward: AdminReward;
  isAdmin: boolean;
  onChanged: () => void;
}) {
  const action = useAdminAction();
  const isPending = reward.status === "pending";

  const approve = () => {
    if (!window.confirm(copy.confirmApprove(reward.name, reward.venue_name)))
      return;
    void action.run(
      () => adminApi.approveReward(reward.reward_code),
      onChanged,
    );
  };
  const turnDown = () => {
    const note = window.prompt(copy.turnDownPrompt(reward.name));
    if (note === null || !note.trim()) return;
    void action.run(
      () => adminApi.turnDownReward(reward.reward_code, note.trim()),
      onChanged,
    );
  };
  const switchVenue = (on: boolean) => {
    if (!window.confirm(copy.confirmSwitch(reward.venue_name, on))) return;
    void action.run(
      () => adminApi.switchVenueRewards(reward.venue_code, on),
      onChanged,
    );
  };

  return (
    <Panel className="grid gap-4 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <b className="font-display text-xl">{reward.name}</b>
          <p className="text-sm text-muted">
            {reward.venue_name} · {reward.venue_code} ·{" "}
            {copy.points(reward.points_needed, reward.visits_needed)}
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
          label={copy.cost}
          value={reward.cost_rupees == null ? "" : `₹${reward.cost_rupees}`}
        />
        <Fact
          label={copy.limit}
          value={
            reward.daily_limit == null
              ? copy.noLimit
              : String(reward.daily_limit)
          }
        />
        <Fact label={copy.sent} value={formatDateTime(reward.sent_at)} />
        {reward.reviewed_at && (
          <Fact
            label={copy.reviewed}
            value={formatDateTime(reward.reviewed_at)}
          />
        )}
        {reward.note && <Fact label={copy.venueNote} value={reward.note} />}
        {reward.review_note && (
          <Fact label={copy.yourNote} value={reward.review_note} />
        )}
      </dl>
      <p className="text-sm text-muted">
        {reward.venue_rewards_enabled
          ? copy.venueRewardsOn
          : copy.venueRewardsOff}
        {reward.status === "live" &&
          ` · ${reward.is_on ? copy.onNow : copy.offNow}`}
      </p>
      <div className="flex flex-wrap gap-3">
        {isPending && (
          <>
            <AdminButton tone="dark" disabled={action.busy} onClick={approve}>
              {copy.approve}
            </AdminButton>
            <AdminButton
              tone="danger"
              disabled={action.busy}
              onClick={turnDown}
            >
              {copy.turnDown}
            </AdminButton>
          </>
        )}
        {isAdmin && reward.status !== "rejected" && (
          <AdminButton
            disabled={action.busy}
            onClick={() => switchVenue(!reward.venue_rewards_enabled)}
          >
            {reward.venue_rewards_enabled ? copy.switchOff : copy.switchOn}
          </AdminButton>
        )}
      </div>
      {action.message && (
        <p role="alert" className="text-sm font-semibold">
          {action.message}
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
