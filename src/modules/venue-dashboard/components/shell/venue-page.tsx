"use client";

import type { ReactNode } from "react";

import { venueRoutes } from "@/config/routes";

import { content, venueTabs } from "../../content";
import { useSession } from "../../hooks/use-session";
import { useVenuePath } from "../../hooks/use-venue-path";
import type { ScenarioPage } from "../../mock/scenario";
import { SHOWS_EXAMPLES, VENUE_DATA_MODE } from "../../services/config";
import { Badge } from "../ui/badges";
import { ButtonLink } from "../ui/button";
import { GuardedLink } from "../ui/guarded-link";
import { Icon } from "../ui/icon";
import { Banner, UnavailableBox } from "../ui/states";
import { NotificationsMenu } from "./notifications-menu";
import { PreviewStateMenu } from "./preview-state-menu";

/**
 * Top bar plus scrolling body. The page's single h1 is the top bar title.
 */
export function VenuePage({
  title,
  scenarioPage,
  banner,
  actions,
  primary,
  children,
  example = false,
  hiddenWhenOff = false,
}: {
  title: string;
  scenarioPage?: ScenarioPage;
  /** Full-width line above the top bar. */
  banner?: ReactNode;
  actions?: ReactNode;
  /** The page's main button, last in the top bar. */
  primary?: ReactNode;
  children: ReactNode;
  /** A screen the API can't serve yet: on test links it shows example data. */
  example?: boolean;
  /** Its numbers are hidden once Notchs is off at the venue. */
  hiddenWhenOff?: boolean;
}) {
  const { isPage } = useVenuePath();
  const isOff = useSession().data?.account?.active === false;
  const hasTab = venueTabs.some((tab) => isPage(tab.href));

  return (
    <main className="flex min-h-0 min-w-0 flex-col overflow-hidden">
      {banner}
      <header className="flex h-15 flex-none items-center gap-1.5 border-b border-line bg-background px-4 sm:h-16 sm:gap-3 sm:px-6">
        {!hasTab && (
          <GuardedLink
            href={venueRoutes.more}
            aria-label={content.shell.backToMore}
            className="-ml-2.5 grid size-11 flex-none place-items-center rounded-[10px] hover:bg-ink/5 sm:hidden"
          >
            <Icon name="chevL" size={22} />
          </GuardedLink>
        )}
        <h1 className="m-0 min-w-0 truncate font-display text-[17px] leading-[1.3] tracking-[-.02em] sm:text-xl">
          {title}
        </h1>
        <div className="ml-auto flex flex-none items-center gap-2">
          {VENUE_DATA_MODE === "mock" && scenarioPage && (
            <PreviewStateMenu page={scenarioPage} />
          )}
          {actions}
          <span className={hasTab ? undefined : "max-sm:hidden"}>
            <NotificationsMenu />
          </span>
          {primary && <span className="max-sm:hidden">{primary}</span>}
        </div>
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 *:shrink-0 sm:gap-5 sm:p-6">
        {example && SHOWS_EXAMPLES && VENUE_DATA_MODE === "api" && (
          <Banner
            tone="info"
            icon="info"
            title={content.common.exampleTitle}
            body={content.common.exampleBody}
          />
        )}
        {hiddenWhenOff && isOff ? <HiddenWhileOff /> : children}
      </div>
    </main>
  );
}

function HiddenWhileOff() {
  const copy = content.shell.off;
  return (
    <UnavailableBox
      badge={<Badge tone="ink">{copy.badge}</Badge>}
      title={copy.title}
      body={copy.body}
    >
      <ButtonLink variant="primary" href={venueRoutes.billing}>
        {copy.restart}
      </ButtonLink>
    </UnavailableBox>
  );
}
