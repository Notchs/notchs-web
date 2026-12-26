"use client";

import {
  content,
  pageTitles,
  venueMenuItems,
  venueNavItems,
  venueTabs,
} from "../../content";
import { useCanOpen } from "../../hooks/use-can";
import { useLogOut } from "../../hooks/use-log-out";
import { useSession } from "../../hooks/use-session";
import { navBadge } from "../../lib/nav-badge";
import { Badge } from "@/shared/components/dashboard/badges";
import { Button } from "@/shared/components/dashboard/button";
import { Overline } from "@/shared/components/dashboard/card";
import { GuardedLink } from "../ui/guarded-link";
import { Icon } from "@/shared/components/dashboard/icon";
import { TrialCard } from "./trial-line";
import { VenuePage } from "./venue-page";

const copy = content.more;
const mainPages = venueNavItems.filter(
  (item) => !venueTabs.some((tab) => tab.href === item.href),
);

/** The phone's menu: every page that has no tab of its own. */
export function MoreScreen() {
  const { data } = useSession();
  const logOut = useLogOut();
  const session = data?.session;
  return (
    <VenuePage title={pageTitles.more}>
      <TrialCard />
      <PageList label={copy.pages} items={mainPages} />
      <Overline className="text-xs">{copy.venue}</Overline>
      <PageList label={copy.venue} items={venueMenuItems} />
      <div className="flex items-center gap-3 px-0.5 py-1">
        <span className="grid size-10 flex-none place-items-center rounded-[10px] bg-ink font-display text-[15px] text-paper">
          {session?.venueInitial}
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <b className="truncate">{session?.venueName}</b>
          <span className="truncate text-[13px] text-muted">
            {session && `${session.memberName} · ${session.memberRole}`}
          </span>
        </span>
        <Button size="sm" className="text-sm" onClick={logOut}>
          {content.shell.logOut}
        </Button>
      </div>
    </VenuePage>
  );
}

function PageList({
  label,
  items,
}: {
  label: string;
  items: typeof venueNavItems;
}) {
  const session = useSession().data;
  const canOpen = useCanOpen();
  const shown = items.filter(({ href }) => canOpen(href));
  if (shown.length === 0) return null;
  return (
    <nav
      aria-label={label}
      className="flex flex-col divide-y divide-line overflow-hidden rounded-[10px] border border-line bg-card"
    >
      {shown.map((item) => {
        const badge = navBadge(item.href, session);
        return (
          <GuardedLink
            key={item.href}
            href={item.href}
            className="flex min-h-14 items-center gap-3 px-4 font-semibold active:bg-ink/5"
          >
            <Icon name={item.icon} size={18} />
            <span className="min-w-0 flex-1 truncate">{item.label}</span>
            {badge && (
              <Badge tone={badge.loud ? "volt" : "soft"}>{badge.text}</Badge>
            )}
            <Icon name="chevR" size={18} className="text-muted" />
          </GuardedLink>
        );
      })}
    </nav>
  );
}
