"use client";

import { useCallback, useState, type ReactNode } from "react";
import Link from "next/link";

import { adminRoutes } from "@/config/routes";
import { ToastProvider, useToast } from "@/shared/components/dashboard/toast";
import { ApiError } from "@/shared/lib/api-client";
import { isHttpUrl, WEEK } from "@/shared/lib/venue-profile";

import { adminContent } from "../content";
import { adminApi, type AdminVenueDetail } from "../lib/api";
import { auditLogHref } from "../lib/audit-log";
import { useAdminQuery } from "../lib/use-admin-query";
import { AdminPageHeader } from "./admin-page-header";
import { AdminButton, LoadState, formatDate, formatDateTime } from "./admin-ui";
import { AdminVenueForm } from "./admin-venue-form";
import { OwnerLoginCard } from "./admin-venue-login";
import { VenueRedemptions } from "./admin-venue-redemptions";
import { VenueScans } from "./admin-venue-scans";
import { useCan } from "./use-can";
import { Fact, Facts, VenueCard } from "./venue-card";
import { VenueStatusPill } from "./venue-status-pill";

const copy = adminContent.venue;

const linkStyles = "font-semibold underline underline-offset-2";

/** Everything about one venue, with changes for people who can edit venues. */
export function AdminVenueDetailPage({ code }: { code: string }) {
  return (
    <ToastProvider>
      <Link
        href={adminRoutes.venues}
        prefetch={false}
        className="mb-4 inline-flex min-h-10 items-center text-sm font-semibold underline underline-offset-2"
      >
        {copy.back}
      </Link>
      <VenueDetail key={code} code={code} />
    </ToastProvider>
  );
}

/** 422: the address isn't shaped like a venue code, so no venue has it. */
const isMissing = (error: unknown) =>
  error instanceof ApiError &&
  (error.code === "admin.venue_not_found" || error.status === 422);

function VenueDetail({ code }: { code: string }) {
  const fetcher = useCallback(() => adminApi.venue(code), [code]);
  const { data, error, refresh, setData } = useAdminQuery(fetcher);
  const can = useCan();
  const toast = useToast();
  const [editing, setEditing] = useState(false);

  if (isMissing(error)) {
    return (
      <h1 className="py-10 text-center text-xl font-semibold">
        {copy.notFound}
      </h1>
    );
  }
  if (!data) return <LoadState error={error} onRetry={refresh} />;

  const { profile } = data;
  const category =
    adminContent.venues.category[profile.category] ?? profile.category_name;
  const stopped = profile.status === "paused" || profile.status === "closed";

  return (
    <>
      <AdminPageHeader
        title={profile.name}
        description={`${profile.venue_code} · ${category}`}
        actions={
          can("venues", "edit") &&
          !editing && (
            <AdminButton tone="dark" onClick={() => setEditing(true)}>
              {copy.edit}
            </AdminButton>
          )
        }
      />
      <div className="-mt-4 mb-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <VenueStatusPill status={profile.status} />
        {stopped && data.status_reason && <span>{data.status_reason}</span>}
        <span className="text-muted">
          {[
            copy.joined(formatDate(data.joined_at)),
            data.signed_at && copy.signed(formatDate(data.signed_at)),
            data.live_at && copy.live(formatDate(data.live_at)),
            data.closed_at && copy.closed(formatDate(data.closed_at)),
          ]
            .filter(Boolean)
            .join(" · ")}
        </span>
      </div>

      {editing && (
        <div className="mb-4">
          <AdminVenueForm
            profile={profile}
            categoryLabel={category}
            onClose={() => setEditing(false)}
            onSaved={(venue) => {
              setData(venue);
              setEditing(false);
              toast(copy.saved);
            }}
          />
        </div>
      )}
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className="grid gap-4">
          {!editing && <DetailsCard venue={data} category={category} />}
          <NumbersCard venue={data} />
          <LocationCard venue={data} />
        </div>
        <div className="grid gap-4">
          <OwnerLoginCard
            venueCode={profile.venue_code}
            logins={data.logins}
            onChanged={refresh}
          />
          <CounterCard counter={data.counter} />
          <VenueCard title={copy.tags.title}>
            <Facts>
              <Fact label={copy.tags.tags} wide>
                {data.tags.join(", ")}
              </Fact>
              <Fact label={copy.tags.menu} wide>
                {data.menu_items.join(", ")}
              </Fact>
            </Facts>
          </VenueCard>
          <VenueCard title={copy.application.title}>
            {data.application_code ? (
              <p className="flex flex-wrap items-baseline gap-x-3 text-sm">
                <span className="font-mono">{data.application_code}</span>
                {can("venue_applications", "view") && (
                  <Link
                    href={`${adminRoutes.applications}?status=approved`}
                    prefetch={false}
                    className={linkStyles}
                  >
                    {copy.application.open}
                  </Link>
                )}
              </p>
            ) : (
              <p className="text-sm text-muted">{copy.application.none}</p>
            )}
          </VenueCard>
          {can("audit_log", "view") && (
            <VenueCard title={copy.history.title}>
              <p className="text-sm">
                <Link
                  href={auditLogHref({ about: profile.venue_code })}
                  prefetch={false}
                  className={linkStyles}
                >
                  {copy.history.open}
                </Link>
              </p>
            </VenueCard>
          )}
        </div>
      </div>
      {/* Gone since the page opened: loading the venue again says so. */}
      <VenueRedemptions
        venueCode={profile.venue_code}
        onVenueMissing={refresh}
      />
      <VenueScans venueCode={profile.venue_code} onVenueMissing={refresh} />
    </>
  );
}

function DetailsCard({
  venue: { profile },
  category,
}: {
  venue: AdminVenueDetail;
  category: string;
}) {
  const labels = copy.details;
  return (
    <VenueCard title={labels.title}>
      <Facts>
        <Fact label={labels.name}>{profile.name}</Fact>
        <Fact label={labels.category}>{category}</Fact>
        <Fact label={labels.tagline} wide>
          {profile.tagline}
        </Fact>
        <Fact label={labels.description} wide>
          {profile.full_description}
        </Fact>
        <Fact label={labels.address} wide>
          {profile.address}
        </Fact>
        <Fact label={labels.landmark}>{profile.landmark}</Fact>
        <Fact label={labels.phone}>{profile.contact_phone}</Fact>
        <Fact label={labels.menu}>{outside(profile.menu_url)}</Fact>
        <Fact label={labels.website}>{outside(profile.website_url)}</Fact>
        <Fact label={labels.instagram}>
          {profile.instagram_handle &&
            outside(
              `https://instagram.com/${profile.instagram_handle}`,
              `@${profile.instagram_handle}`,
            )}
        </Fact>
        <Fact label={labels.scanCode}>{profile.scan_code}</Fact>
        <Fact label={labels.discover}>
          {profile.visible_on_discover ? copy.yes : copy.no}
        </Fact>
        <Fact label={labels.amenities} wide>
          {profile.amenities.join(", ")}
        </Fact>
        <Fact label={labels.hours} wide>
          {profile.opening_hours && (
            <ul>
              {WEEK.map((day) => (
                <li key={day} className="flex gap-2 tabular-nums">
                  <span className="w-10 text-muted">{copy.days[day]}</span>
                  {profile.opening_hours?.[day]
                    ?.map((range) => range.join("–"))
                    .join(", ") || labels.dayClosed}
                </li>
              ))}
            </ul>
          )}
        </Fact>
      </Facts>
    </VenueCard>
  );
}

/** A venue wrote it, so only a web address becomes a link. */
function outside(url: string | null, text = url): ReactNode {
  if (!url || !isHttpUrl(url)) return url;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer nofollow"
      className="underline underline-offset-2"
    >
      {text}
    </a>
  );
}

function LocationCard({ venue }: { venue: AdminVenueDetail }) {
  const { latitude, longitude, profile } = venue;
  return (
    <VenueCard title={copy.location.title}>
      <Facts>
        <Fact label={copy.location.area}>{profile.area}</Fact>
        <Fact label={copy.location.city}>{profile.city}</Fact>
        <Fact label={copy.location.coordinates} wide>
          {latitude === null || longitude === null
            ? copy.location.notOnMap
            : `${latitude}, ${longitude}`}
        </Fact>
      </Facts>
    </VenueCard>
  );
}

function NumbersCard({ venue }: { venue: AdminVenueDetail }) {
  const labels = copy.numbers;
  return (
    <VenueCard title={labels.title}>
      <Facts>
        <Fact label={labels.total}>
          {venue.total_notchs.toLocaleString("en-IN")}
        </Fact>
        <Fact label={labels.week}>
          {venue.notchs_last_7_days.toLocaleString("en-IN")}
        </Fact>
        <Fact label={labels.founding}>
          {venue.founding_number && `#${venue.founding_number}`}
        </Fact>
        <Fact label={labels.freeUntil}>{formatDate(venue.free_until)}</Fact>
        <Fact label={labels.rewards}>
          {venue.rewards_enabled
            ? labels.on
            : venue.rewards_requested_at
              ? labels.offAsked(formatDate(venue.rewards_requested_at))
              : labels.off}
        </Fact>
      </Facts>
    </VenueCard>
  );
}

function CounterCard({ counter }: { counter: AdminVenueDetail["counter"] }) {
  const labels = copy.counter;
  return (
    <VenueCard title={labels.title}>
      {counter ? (
        <Facts>
          <Fact label={labels.label}>{counter.label}</Fact>
          <Fact label={labels.paired}>
            {counter.paired ? formatDate(counter.paired_at) : labels.notPaired}
          </Fact>
          <Fact label={labels.state}>
            {counter.online ? labels.online : labels.offline}
          </Fact>
          <Fact label={labels.lastSeen}>
            {formatDateTime(counter.last_seen_at)}
          </Fact>
          <Fact label={labels.model}>{counter.device_model}</Fact>
          <Fact label={labels.version}>{counter.app_version}</Fact>
        </Facts>
      ) : (
        <p className="text-sm text-muted">{labels.none}</p>
      )}
    </VenueCard>
  );
}
