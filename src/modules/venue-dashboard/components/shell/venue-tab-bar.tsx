"use client";

import { env } from "@/config/env";
import { venueRoutes } from "@/config/routes";
import { cn } from "@/shared/lib/cn";

import { content, venueTabs } from "../../content";
import { useVenuePath } from "../../hooks/use-venue-path";
import { GuardedLink } from "../ui/guarded-link";
import { Icon } from "../ui/icon";

/** Phones only. Pages without a tab of their own sit under More. */
export function VenueTabBar() {
  const { isPage } = useVenuePath();
  const current =
    venueTabs.find((tab) => isPage(tab.href))?.href ?? venueRoutes.more;

  return (
    <nav
      aria-label={content.shell.mainNavigation}
      className={cn(
        "flex border-t border-line bg-card pb-[env(safe-area-inset-bottom)] sm:hidden",
        // The team preview's "All pages" link sits in this corner.
        env.siteAccess === "team" && "pb-14",
      )}
    >
      {venueTabs.map((tab) => {
        const active = tab.href === current;
        return (
          <GuardedLink
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex h-18 flex-1 flex-col items-center justify-center gap-1 text-[11px] font-semibold text-muted focus-visible:outline-2 focus-visible:-outline-offset-4",
              active && "text-ink",
            )}
          >
            <span
              className={cn(
                "grid h-7 w-11 place-items-center rounded-full",
                active &&
                  (tab.href === venueRoutes.verify
                    ? "bg-volt text-ink"
                    : "bg-ink text-volt"),
              )}
            >
              <Icon name={tab.icon} />
            </span>
            {tab.label}
          </GuardedLink>
        );
      })}
    </nav>
  );
}
