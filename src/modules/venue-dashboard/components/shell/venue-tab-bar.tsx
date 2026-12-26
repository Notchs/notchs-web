"use client";

import { venueRoutes } from "@/config/routes";
import { DashboardTabBar } from "@/shared/components/dashboard/shell";

import { content, venueTabs } from "../../content";
import { useCanOpen } from "../../hooks/use-can";
import { useVenuePath } from "../../hooks/use-venue-path";

/** Phones only. Pages without a tab of their own sit under More. */
export function VenueTabBar() {
  const { isPage } = useVenuePath();
  const canOpen = useCanOpen();
  const current =
    venueTabs.find((tab) => isPage(tab.href))?.href ?? venueRoutes.more;

  return (
    <DashboardTabBar
      label={content.shell.mainNavigation}
      items={venueTabs.filter(({ href }) => canOpen(href))}
      current={current}
      voltHref={venueRoutes.verify}
    />
  );
}
