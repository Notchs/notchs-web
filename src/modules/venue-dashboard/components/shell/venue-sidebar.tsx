"use client";

import { venueRoutes } from "@/config/routes";
import {
  DashboardSidebar,
  SidebarAccount,
} from "@/shared/components/dashboard/shell";

import { content, venueNavItems } from "../../content";
import { navBadge } from "../../lib/nav-badge";
import { useSession } from "../../hooks/use-session";
import { useVenuePath } from "../../hooks/use-venue-path";

export function VenueSidebar() {
  const { isPage, isUnder } = useVenuePath();
  const account = useSession().data?.account;

  return (
    <DashboardSidebar
      label={content.shell.navigationLabel}
      navLabel={content.shell.mainNavigation}
      items={venueNavItems}
      isActive={({ href, exact }) => (exact ? isPage(href) : isUnder(href))}
      badgeFor={(href) => navBadge(href, account)}
      footer={<VenueCard />}
    />
  );
}

function VenueCard() {
  const { isUnder } = useVenuePath();
  const session = useSession().data?.session;

  return (
    <SidebarAccount
      href={venueRoutes.profile}
      title={content.shell.venueProfile(session?.venueName ?? "")}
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
