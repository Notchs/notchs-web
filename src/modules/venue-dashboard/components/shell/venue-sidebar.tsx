"use client";

import { usePathname } from "next/navigation";

import { venueRoutes } from "@/config/routes";
import {
  DashboardSidebar,
  SidebarAccount,
  isActivePath,
} from "@/shared/components/dashboard/shell";

import { content, venueNavItems } from "../../content";
import { navBadge } from "../../lib/nav-badge";
import { useSession } from "../../hooks/use-session";

export function VenueSidebar() {
  const account = useSession().data?.account;

  return (
    <DashboardSidebar
      label={content.shell.navigationLabel}
      navLabel={content.shell.mainNavigation}
      items={venueNavItems}
      badgeFor={(href) => navBadge(href, account)}
      footer={<VenueCard />}
    />
  );
}

function VenueCard() {
  const pathname = usePathname();
  const session = useSession().data?.session;

  return (
    <SidebarAccount
      href={venueRoutes.profile}
      title={content.shell.venueProfile(session?.venueName ?? "")}
      active={[venueRoutes.profile, venueRoutes.content].some((href) =>
        isActivePath(pathname, href),
      )}
      initials={session?.venueInitial}
      name={session?.venueName}
      detail={session && `${session.memberName} · ${session.memberRole}`}
      settings={{
        href: venueRoutes.settings,
        label: content.shell.settings,
        active: isActivePath(pathname, venueRoutes.settings),
      }}
    />
  );
}
