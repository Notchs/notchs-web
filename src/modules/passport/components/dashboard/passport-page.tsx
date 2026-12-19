"use client";

import type { ReactNode } from "react";

import { routes } from "@/config/routes";
import { Badge } from "@/shared/components/dashboard/badges";
import { Icon } from "@/shared/components/dashboard/icon";
import { DashLink } from "@/shared/components/dashboard/link";
import { DashboardPage } from "@/shared/components/dashboard/shell";
import { Banner, UnavailableBox } from "@/shared/components/dashboard/states";

import { shellContent } from "../../content";

/**
 * A passport page in the shared dashboard frame: the top bar (title, bell)
 * and the scrolling body.
 */
export function PassportPage({
  title,
  back,
  actions,
  children,
}: {
  title: string;
  /** Phones: a back arrow, for pages under another page. */
  back?: { href: string; label: string };
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <DashboardPage
      title={title}
      back={back}
      actions={
        <>
          {actions}
          <DashLink
            href={routes.passportNotifications}
            aria-label={shellContent.notifications.label}
            title={shellContent.notifications.label}
            className="grid size-11 flex-none place-items-center rounded-[10px] hover:bg-ink/5"
          >
            <Icon name="bell" />
          </DashLink>
        </>
      }
    >
      {children}
    </DashboardPage>
  );
}

/** A part the API can't serve yet: says so instead of showing made-up data. */
export function OpensSoon({ title, body }: { title: string; body: string }) {
  return (
    <UnavailableBox
      badge={<Badge tone="ink">{shellContent.opensSoon}</Badge>}
      title={title}
      body={body}
    />
  );
}

/** Labels made-up data; shown in mock mode only. */
export function ExampleBanner() {
  return (
    <Banner
      tone="info"
      icon="info"
      title={shellContent.example.title}
      body={shellContent.example.body}
    />
  );
}
