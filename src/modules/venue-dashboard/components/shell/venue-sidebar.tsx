"use client";

import { venueRoutes } from "@/config/routes";
import {
  DashboardSidebar,
  SidebarAccount,
} from "@/shared/components/dashboard/shell";

import { content, venueNavItems } from "../../content";
import { navBadge } from "../../lib/nav-badge";
import { useCanOpen } from "../../hooks/use-can";
import { useSession } from "../../hooks/use-session";
import { useVenuePath } from "../../hooks/use-venue-path";

export function VenueSidebar() {
  const { isPage, isUnder } = useVenuePath();
  const canOpen = useCanOpen();
  const session = useSession().data;

  return (
    <DashboardSidebar
      label={content.shell.navigationLabel}
      navLabel={content.shell.mainNavigation}
      items={venueNavItems.filter(({ href }) => canOpen(href))}
      isActive={({ href, exact }) => (exact ? isPage(href) : isUnder(href))}
      badgeFor={(href) => navBadge(href, session)}
      footer={<VenueCard />}
    />
  );
}

function VenueCard() {
  const { isUnder } = useVenuePath();
  const canOpenProfile = useCanOpen()(venueRoutes.profile);
  const session = useSession().data?.session;

  return (
    <SidebarAccount
      href={canOpenProfile ? venueRoutes.profile : venueRoutes.settings}
      title={
        canOpenProfile
          ? content.shell.venueProfile(session?.venueName ?? "")
          : content.shell.settings
      }
      active={[venueRoutes.profile, venueRoutes.content].some((href) =>
        isUnder(href),
      )}
      initials={session?.venueInitial}
      name={session?.venueName}
      detail={session && `${session.memberName} · ${session.memberRole}`}
      settings={{
        href: venueRoutes.settings,
        label: content.shell.settings,
        active: isUnder(venueRoutes.settings),
      }}
    />
  );
}
