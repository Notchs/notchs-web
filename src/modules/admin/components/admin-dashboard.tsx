"use client";

import Link from "next/link";

import { cn } from "@/shared/lib/cn";

import {
  adminContent,
  adminSectionByKey,
  type SidebarSectionKey,
} from "../content";
import { adminApi } from "../lib/api";
import { useAdminQuery } from "../lib/use-admin-query";
import { AdminPageHeader } from "./admin-page-header";
import { LoadState } from "./admin-ui";
import { useCanOpen } from "./use-can";

const copy = adminContent.dashboard;
const cardStyles = "block h-full rounded-2xl border border-line bg-card p-5";

type Stat = {
  label: string;
  value: number;
  hint: string;
  section: SidebarSectionKey;
};

/** Overview: real totals from the API. */
export function AdminDashboard() {
  const { label, description } = adminSectionByKey("dashboard");
  const { data, error, refresh } = useAdminQuery(adminApi.overview);

  const stats: Stat[] = data
    ? [
        {
          label: copy.live,
          value: data.venues_live,
          hint: copy.liveHint(data.venues_signed, data.venues_paused),
          section: "venues",
        },
        {
          label: copy.applications,
          value: data.applications_pending,
          hint: copy.applicationsHint,
          section: "applications",
        },
        {
          label: copy.customers,
          value: data.customers,
          hint: copy.customersHint(data.new_customers_last_7_days),
          section: "customers",
        },
        {
          label: copy.notchs,
          value: data.notchs_today,
          hint: copy.notchsHint(
            data.notchs_last_7_days,
            data.scans_refused_today,
          ),
          section: "notchs",
        },
      ]
    : [];

  return (
    <>
      <AdminPageHeader title={label} description={description} />
      {!data ? (
        <LoadState error={error} onRetry={refresh} />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <li key={stat.label}>
              <StatCard stat={stat} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

/** Opens its section, for people who can view that section. */
function StatCard({ stat }: { stat: Stat }) {
  const section = adminSectionByKey(stat.section);
  const canOpen = useCanOpen();
  const numbers = (
    <>
      <p className="text-sm font-normal text-muted">{stat.label}</p>
      <p className="mt-3 font-display text-4xl leading-none font-extrabold tabular-nums">
        {stat.value.toLocaleString("en-IN")}
      </p>
      <p className="mt-2 text-sm text-muted">{stat.hint}</p>
    </>
  );
  return canOpen(section) ? (
    <Link href={section.href} className={cn(cardStyles, "hover:bg-block")}>
      {numbers}
    </Link>
  ) : (
    <div className={cardStyles}>{numbers}</div>
  );
}
