"use client";

import { venueRoutes } from "@/config/routes";

import { content } from "../../content";
import { useCanOpen } from "../../hooks/use-can";
import { useSession } from "../../hooks/use-session";
import { formatNumber, formatRupees } from "../../lib/format";
import { GuardedLink } from "../ui/guarded-link";
import { Icon } from "@/shared/components/dashboard/icon";
import { SectionLink } from "../ui/section-link";

const copy = content.shell.trial;

/** Across the top of Overview while the free trial runs. */
export function TrialBar() {
  const account = useSession().data?.account;
  if (!account?.active || !account.trial) return null;
  const { trial, soFar } = account;
  return (
    <div
      role="status"
      className="flex flex-none flex-wrap items-center gap-x-3.5 gap-y-2 bg-ink px-6 py-3 text-sm text-paper max-sm:hidden"
    >
      <span className="min-w-60 flex-1">
        <b className="text-volt">{copy.left(trial.daysLeft)}</b>{" "}
        {copy.ends(trial.endsOn)}{" "}
        <b className="text-volt">{copy.visits(formatNumber(soFar.visits))}</b>
        {copy.about} <b className="text-volt">{formatRupees(soFar.sales)}</b>{" "}
        {copy.inSales}
      </span>
      <SectionLink variant="volt" size="sm" href={venueRoutes.billing}>
        {copy.choose}
      </SectionLink>
    </div>
  );
}

/** The same on phones, as a link card. */
export function TrialCard() {
  const trial = useSession().data?.account?.trial;
  const canOpen = useCanOpen();
  if (!trial || !canOpen(venueRoutes.billing)) return null;
  return (
    <GuardedLink
      href={venueRoutes.billing}
      className="flex min-h-12 items-center gap-3 rounded-xl bg-ink px-4 py-3 text-sm text-paper sm:hidden"
    >
      <span className="min-w-0 flex-1">
        <b className="block text-volt">{copy.left(trial.daysLeft)}</b>
        {copy.choice(trial.endsOn)}
      </span>
      <Icon name="chevR" size={18} className="text-volt" />
    </GuardedLink>
  );
}
