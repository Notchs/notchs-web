"use client";

import { useState, type ReactNode } from "react";

import { venueRoutes } from "@/config/routes";

import { siteConfig } from "@/config/site";

import { content, pageTitles } from "../../content";
import { useAction } from "../../hooks/use-action";
import { useCan, useCanOpen } from "../../hooks/use-can";
import { useDateRange } from "../../hooks/use-date-range";
import { useLogOut } from "../../hooks/use-log-out";
import { useToast } from "@/shared/components/dashboard/toast";
import { useSettings } from "../../hooks/use-venue-data";
import { useSession } from "../../hooks/use-session";
import { copyText } from "../../lib/browser-actions";
import { exportCustomersCsv, exportVisitsCsv } from "../../lib/exports";
import { firstPage } from "../../lib/access";
import { VENUE_DATA_MODE } from "../../services/config";
import { venueData } from "../../services/venue-data.service";
import type { NotificationPreferences, SettingsResponse } from "../../types";
import { VenuePage } from "../shell/venue-page";
import { Badge } from "@/shared/components/dashboard/badges";
import { Button, ButtonLink } from "@/shared/components/dashboard/button";
import { Card, Grid, Overline } from "@/shared/components/dashboard/card";
import { Toggle } from "@/shared/components/dashboard/controls";
import { Banner } from "@/shared/components/dashboard/states";
import { QueryBoundary } from "../ui/query-boundary";
import {
  ChangeEmailModal,
  ChangePasswordModal,
  DeleteVenueModal,
} from "./settings-modals";
import { SectionLink } from "../ui/section-link";

const copy = content.settings;
const TOGGLE_KEYS = Object.keys(
  copy.toggles,
) as (keyof NotificationPreferences)[];

const mailto = (subject: string) =>
  `mailto:${siteConfig.supportEmail}?subject=${encodeURIComponent(subject)}`;

export function SettingsScreen() {
  const query = useSettings();
  return (
    <VenuePage title={pageTitles.settings} scenarioPage="settings">
      <QueryBoundary query={query}>
        {(data) => <SettingsBody data={data} />}
      </QueryBoundary>
    </VenuePage>
  );
}

function SectionCard({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <Card className="gap-0 divide-y divide-line px-5 py-2">
      <div className="flex min-h-14 items-center">
        <Overline>{title}</Overline>
      </div>
      {children}
    </Card>
  );
}

function Row({
  label,
  note,
  children,
}: {
  label: ReactNode;
  note?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-14 items-center gap-3 py-1.5">
      <span className="min-w-0 flex-1 text-[15px]">
        {label}
        {note && <span className="block text-[13px] text-muted">{note}</span>}
      </span>
      {children}
    </div>
  );
}

function SettingsBody({ data }: { data: SettingsResponse }) {
  const toast = useToast();
  const can = useCan();
  const canOpen = useCanOpen();
  const logOut = useLogOut();
  const { range } = useDateRange();
  const { data: sessionData, refresh: refreshSession } = useSession();
  const venueName = sessionData?.session.venueName ?? "";
  const { run } = useAction();
  /** Set once they change it here, until the session has it too. */
  const [newEmail, setNewEmail] = useState<string | null>(null);
  const email = newEmail ?? sessionData?.session.memberEmail ?? "";
  const [preferences, setPreferences] = useState(data.preferences);
  const [dialog, setDialog] = useState<"password" | "email" | "delete" | null>(
    null,
  );
  const close = () => setDialog(null);

  const setPreference = (
    key: keyof NotificationPreferences,
    value: boolean,
  ) => {
    if (!preferences) return;
    const previous = preferences;
    const next = { ...preferences, [key]: value };
    setPreferences(next);
    void run(() => venueData.saveNotificationPreferences(next)).then((done) => {
      if (!done) setPreferences(previous);
    });
  };

  return (
    <>
      {!firstPage(canOpen) && (
        <Banner
          tone="info"
          icon="info"
          title={copy.limited}
          body={copy.limitedBody}
        />
      )}
      <Grid columns={2} className="items-start">
        <SectionCard title={copy.account}>
          <Row label={copy.email} note={email}>
            <Button variant="text" size="sm" onClick={() => setDialog("email")}>
              {copy.change}
            </Button>
          </Row>
          <Row label={copy.password}>
            <Button
              variant="text"
              size="sm"
              onClick={() => setDialog("password")}
            >
              {copy.change}
            </Button>
          </Row>
          {canOpen(venueRoutes.profile) && (
            <Row label={copy.venueProfile}>
              <SectionLink variant="text" href={venueRoutes.profile}>
                {content.common.open}
              </SectionLink>
            </Row>
          )}
          <Row label={copy.teamAccess}>
            <SectionLink variant="text" href={venueRoutes.team}>
              {content.common.open}
            </SectionLink>
          </Row>
          {canOpen(venueRoutes.billing) && (
            <Row label={copy.billingPlan}>
              <SectionLink variant="text" href={venueRoutes.billing}>
                {content.common.open}
              </SectionLink>
            </Row>
          )}
        </SectionCard>

        {preferences && (
          <SectionCard title={copy.notifications}>
            {TOGGLE_KEYS.map((key) => (
              <Row
                key={key}
                label={copy.toggles[key].label}
                note={copy.toggles[key].note}
              >
                <Toggle
                  label={copy.toggles[key].label}
                  checked={preferences[key]}
                  onChange={(value) => setPreference(key, value)}
                />
              </Row>
            ))}
          </SectionCard>
        )}

        {can("insights", "view") && (
          <SectionCard title={copy.data}>
            <Row label={copy.exportVisits}>
              <Button
                variant="text"
                size="sm"
                icon="download"
                onClick={() =>
                  run(async () => {
                    const { visits } = await venueData.getVisits(range);
                    exportVisitsCsv(
                      visits.filter((visit) => visit.status === "Verified"),
                    );
                  }, content.common.exportDone)
                }
              >
                {copy.exportAction}
              </Button>
            </Row>
            <Row label={copy.exportSegments}>
              <Button
                variant="text"
                size="sm"
                icon="download"
                onClick={() =>
                  run(async () => {
                    const { customers } = await venueData.getCustomers(range);
                    exportCustomersCsv(customers);
                  }, content.common.exportDone)
                }
              >
                {copy.exportAction}
              </Button>
            </Row>
            <span className="block py-2.5 text-[13px] text-muted">
              {copy.exportNote}
            </span>
          </SectionCard>
        )}

        <SectionCard title={copy.help}>
          {canOpen(venueRoutes.counter) && (
            <Row label={copy.setupGuide}>
              <SectionLink variant="text" href={venueRoutes.counter}>
                {content.common.open}
              </SectionLink>
            </Row>
          )}
          {data.supportHours && (
            <Row label={copy.whatsapp} note={data.supportHours}>
              <Button
                variant="text"
                size="sm"
                icon="chat"
                onClick={() => toast(copy.chatToast)}
              >
                {copy.chat}
              </Button>
            </Row>
          )}
          {data.supportEmail && (
            <Row label={copy.emailSupport} note={data.supportEmail}>
              <Button
                variant="text"
                size="sm"
                icon="copy"
                onClick={async () => {
                  const copied = await copyText(data.supportEmail);
                  toast(
                    copied ? content.common.copied : content.common.copyFailed,
                  );
                }}
              >
                {copy.copy}
              </Button>
            </Row>
          )}
          <Row
            label={
              <span className="flex items-center gap-2">
                {copy.bookVisit}
                <Badge tone="line" className="h-5 text-[11px]">
                  {copy.pilot}
                </Badge>
              </span>
            }
          >
            {VENUE_DATA_MODE === "api" ? (
              // Real venues: the request reaches the team by email.
              <ButtonLink
                variant="text"
                size="sm"
                href={mailto(copy.bookSubject(venueName))}
              >
                {copy.book}
              </ButtonLink>
            ) : (
              <Button
                variant="text"
                size="sm"
                onClick={() => toast(copy.bookToast)}
              >
                {copy.book}
              </Button>
            )}
          </Row>
        </SectionCard>
      </Grid>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button icon="logout" onClick={logOut}>
          {copy.logOut}
        </Button>
        {VENUE_DATA_MODE === "api" ? (
          // Closing a real venue is done with the team (billing, guests' Notchs).
          <ButtonLink
            variant="danger"
            icon="trash"
            href={mailto(copy.closeSubject(venueName))}
          >
            {copy.closeVenue}
          </ButtonLink>
        ) : (
          <Button
            variant="danger"
            icon="trash"
            onClick={() => setDialog("delete")}
          >
            {copy.deleteVenue}
          </Button>
        )}
      </div>

      {dialog === "password" && <ChangePasswordModal onClose={close} />}
      {dialog === "email" && (
        <ChangeEmailModal
          onClose={close}
          onChanged={(next) => {
            setNewEmail(next);
            refreshSession();
            close();
          }}
        />
      )}
      {dialog === "delete" && (
        <DeleteVenueModal venueName={venueName} onClose={close} />
      )}
    </>
  );
}
