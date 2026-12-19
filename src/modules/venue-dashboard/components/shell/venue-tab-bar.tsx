"use client";

import { usePathname } from "next/navigation";

import { venueRoutes } from "@/config/routes";
import { DashboardTabBar } from "@/shared/components/dashboard/shell";

import { content, venueTabs } from "../../content";

/** Phones only. Pages without a tab of their own sit under More. */
export function VenueTabBar() {
  const pathname = usePathname();
  const current =
    venueTabs.find((tab) => tab.href === pathname)?.href ?? venueRoutes.more;

  return (
    <DashboardTabBar
      label={content.shell.mainNavigation}
      items={venueTabs}
      current={current}
      voltHref={venueRoutes.verify}
    />
  );
}
