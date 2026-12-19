"use client";

import type { ReactNode } from "react";

import { venueRoutes } from "@/config/routes";
import { DashboardPage } from "@/shared/components/dashboard/shell";

import { content, venueTabs } from "../../content";
import { useSession } from "../../hooks/use-session";
import { useVenuePath } from "../../hooks/use-venue-path";
import type { ScenarioPage } from "../../mock/scenario";
import { SHOWS_EXAMPLES, VENUE_DATA_MODE } from "../../services/config";
import { Badge } from "@/shared/components/dashboard/badges";
import { ButtonLink } from "@/shared/components/dashboard/button";
import { Banner, UnavailableBox } from "@/shared/components/dashboard/states";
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
    <DashboardPage
      title={title}
      banner={banner}
      back={
        hasTab
          ? undefined
          : { href: venueRoutes.more, label: content.shell.backToMore }
      }
      actions={
        <>
          {VENUE_DATA_MODE === "mock" && scenarioPage && (
            <PreviewStateMenu page={scenarioPage} />
          )}
          {actions}
          <span className={hasTab ? undefined : "max-sm:hidden"}>
            <NotificationsMenu />
          </span>
          {primary && <span className="max-sm:hidden">{primary}</span>}
        </>
      }
    >
      {example && SHOWS_EXAMPLES && VENUE_DATA_MODE === "api" && (
        <Banner
          tone="info"
          icon="info"
          title={content.common.exampleTitle}
          body={content.common.exampleBody}
        />
      )}
      {hiddenWhenOff && isOff ? <HiddenWhileOff /> : children}
    </DashboardPage>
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
