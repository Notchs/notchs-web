import type { ReactNode } from "react";

import { adminContent } from "../content";
import type { RedemptionTotals as Totals } from "../lib/api";
import { Panel } from "./admin-ui";

const copy = adminContent.redemptions;

const count = (value: number) => value.toLocaleString("en-IN");

/** A new reason shows as the API sends it, with spaces. */
export const reasonLabel = (reason: string) =>
  copy.reasonLabel[reason] ?? reason.replaceAll("_", " ");

/**
 * What happened to the claims, on the Redemptions page and a venue's page.
 * Without totals the cards keep their place, so nothing jumps while loading.
 */
export function RedemptionTotals({
  totals,
  isLoading = false,
}: {
  totals?: Totals;
  isLoading?: boolean;
}) {
  const reasons = Object.entries(totals?.rejected_by_reason ?? {})
    .filter(([, refused]) => refused > 0)
    .sort((a, b) => b[1] - a[1]);
  const show = (value: (totals: Totals) => string) =>
    totals ? value(totals) : isLoading ? "…" : copy.none;

  return (
    <dl
      aria-busy={isLoading}
      className="grid grid-cols-2 items-stretch gap-3 lg:grid-cols-4"
    >
      <Total
        label={copy.totals.claimed}
        value={show((t) => count(t.claimed))}
      />
      <Total label={copy.totals.given} value={show((t) => count(t.given))} />
      <Total
        label={copy.totals.rejected}
        value={show((t) => count(t.rejected))}
      >
        {reasons.map(([reason, refused]) => (
          <span key={reason} className="flex justify-between gap-2">
            <span>{reasonLabel(reason)}</span>
            <b className="tabular-nums">{count(refused)}</b>
          </span>
        ))}
      </Total>
      <Total
        label={copy.totals.expired}
        value={show((t) => count(t.expired))}
      />
      <Total
        label={copy.totals.cancelled}
        value={show((t) => count(t.cancelled))}
      />
      <Total
        label={copy.totals.waiting}
        value={show((t) => count(t.waiting))}
      />
      <Total
        label={copy.totals.points}
        value={show((t) => count(t.points_given))}
      />
      <Total
        label={copy.totals.cost}
        value={show((t) => adminContent.rewards.rupees(t.cost_rupees_given))}
      >
        {totals && totals.given_without_cost > 0 && (
          <span>{copy.withoutCost(totals.given_without_cost)}</span>
        )}
      </Total>
    </dl>
  );
}

function Total({
  label,
  value,
  children,
}: {
  label: string;
  value: string;
  children?: ReactNode;
}) {
  return (
    <Panel className="min-w-0 p-4">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-2">
        <span className="font-display text-lg leading-none font-extrabold [overflow-wrap:anywhere] tabular-nums sm:text-2xl">
          {value}
        </span>{" "}
        <span className="mt-2 grid gap-1 text-xs empty:hidden">{children}</span>
      </dd>
    </Panel>
  );
}
