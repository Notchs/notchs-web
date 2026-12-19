"use client";

import type { ReactNode } from "react";

import { routes } from "@/config/routes";
import { Badge } from "@/shared/components/dashboard/badges";
import { Icon } from "@/shared/components/dashboard/icon";
import { DashLink } from "@/shared/components/dashboard/link";
import { DashboardPage } from "@/shared/components/dashboard/shell";
import { Banner, UnavailableBox } from "@/shared/components/dashboard/states";
import { cn } from "@/shared/lib/cn";

import { shellContent } from "../../content";
import { SHOWS_EXAMPLE_DATA } from "../../lib/config";
import { exampleNotifications } from "../../mock/dashboard.dummydata";

/**
 * A passport page in the shared dashboard frame: the top bar (title, bell)
 * and the scrolling body. Pages on example data say so; the live site shows
 * "Opens soon" instead of invented numbers.
 */
export function PassportPage({
  title,
  back,
  actions,
  example = false,
  children,
}: {
  title: string;
  /** Phones: a back arrow, for pages under another page. */
  back?: { href: string; label: string };
  actions?: ReactNode;
  /** The page runs on example data (mock/dashboard.dummydata.ts). */
  example?: boolean;
  children: ReactNode;
}) {
  return (
    <DashboardPage
      title={title}
      back={back}
      actions={
        <>
          {actions}
          <NotificationsLink />
        </>
      }
    >
      {example && !SHOWS_EXAMPLE_DATA ? (
        <UnavailableBox
          badge={<Badge tone="ink">{shellContent.notLive.badge}</Badge>}
          title={shellContent.notLive.title}
          body={shellContent.notLive.body}
        />
      ) : (
        <>
          {example && (
            <Banner
              tone="info"
              icon="info"
              title={shellContent.example.title}
              body={shellContent.example.body}
            />
          )}
          {children}
        </>
      )}
    </DashboardPage>
  );
}

function NotificationsLink() {
  const unread = SHOWS_EXAMPLE_DATA
    ? exampleNotifications.filter((item) => item.unread).length
    : 0;
  return (
    <DashLink
      href={routes.passportNotifications}
      aria-label={shellContent.notificationsLink(unread)}
      title={shellContent.notifications.label}
      className="relative grid size-11 flex-none place-items-center rounded-[10px] hover:bg-ink/5"
    >
      <Icon name="bell" />
      {unread > 0 && (
        <span
          aria-hidden="true"
          className={cn(
            "absolute top-1.5 right-1.5 grid min-w-4.5 place-items-center rounded-full bg-volt px-1 text-[10px] leading-4.5 font-semibold text-ink",
          )}
        >
          {unread}
        </span>
      )}
    </DashLink>
  );
}
