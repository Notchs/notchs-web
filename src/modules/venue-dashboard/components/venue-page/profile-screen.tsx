"use client";

import type { ReactNode } from "react";

import { venueRoutes } from "@/config/routes";
import { cn } from "@/shared/lib/cn";
import { instagramHandle } from "@/shared/lib/venue-profile";

import { content, pageTitles } from "../../content";
import { useCanOpen } from "../../hooks/use-can";
import { useLogOut } from "../../hooks/use-log-out";
import { useBilling } from "../../hooks/use-venue-data";
import { useVenueDraft } from "../../hooks/use-venue-draft";
import { openDays, openingTimes } from "../../lib/venue-profile";
import type { PublicStats, VenueProfile } from "../../types";
import { VenuePage } from "../shell/venue-page";
import { Badge } from "@/shared/components/dashboard/badges";
import { Button } from "@/shared/components/dashboard/button";
import {
  Card,
  SectionHead,
  SideGrid,
} from "@/shared/components/dashboard/card";
import { Icon, type IconName } from "@/shared/components/dashboard/icon";
import { ErrorState, PageSkeleton } from "@/shared/components/dashboard/states";
import { SectionLink } from "../ui/section-link";

const copy = content.venuePage.profilePage;
const labels = content.venuePage.form;

/** The venue's profile as a page to read; editing lives on Edit venue page. */
export function ProfileScreen() {
  const { profile, stats, error, retry } = useVenueDraft();
  // Only for the founding badge: the page works without it.
  const foundingNumber = useBilling().data?.founding?.number ?? null;
  const logOut = useLogOut();
  return (
    <VenuePage
      title={pageTitles.profile}
      scenarioPage="venue-page"
      actions={
        <>
          <SectionLink size="sm" icon="edit" href={venueRoutes.content}>
            {copy.edit}
          </SectionLink>
          <Button
            size="sm"
            icon="logout"
            className="text-unnotched"
            onClick={logOut}
          >
            {content.shell.logOut}
          </Button>
        </>
      }
    >
      {error ? (
        <ErrorState onRetry={retry} />
      ) : !profile || !stats ? (
        <PageSkeleton />
      ) : (
        <ProfileView
          profile={profile}
          stats={stats}
          foundingNumber={foundingNumber}
        />
      )}
    </VenuePage>
  );
}

/** "9:00 AM" from "09:00". */
function clock(time: string) {
  const [hour, minute] = time.split(":").map(Number);
  const twelve = hour % 12 === 0 ? 12 : hour % 12;
  return `${twelve}:${String(minute).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`;
}

function ProfileView({
  profile,
  stats,
  foundingNumber,
}: {
  profile: VenueProfile;
  stats: PublicStats;
  foundingNumber: number | null;
}) {
  const { opens, closes } = openingTimes(profile);
  const days = openDays(profile);
  const handle = instagramHandle(profile.instagram);
  const place = [profile.area, profile.city].filter(Boolean).join(" · ");
  const fullAddress = [
    profile.address,
    [profile.city, profile.state].filter(Boolean).join(", "),
    profile.pincode,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="flex min-w-0 flex-col gap-5">
      {/* Header: cover, logo, name and the public numbers. */}
      <Card className="gap-0 overflow-hidden p-0">
        <div
          className={cn(
            "relative h-40 sm:h-52",
            profile.hasCover
              ? "bg-[repeating-linear-gradient(120deg,#2a2a33_0_18px,#24242c_18px_36px)]"
              : "bg-gradient-to-br from-graphite to-ink",
          )}
        >
          {!profile.hasCover && (
            <span className="absolute inset-0 grid place-items-center text-[13px] text-stone-light">
              {labels.noCover}
            </span>
          )}
        </div>
        <div className="flex flex-col gap-4 px-5 pb-5 sm:px-6">
          <div className="relative z-10 -mt-12 flex flex-wrap items-end gap-4 sm:-mt-14">
            {/* Example logo: the venue's initial until uploads are stored. */}
            <span
              className={cn(
                "grid size-24 flex-none place-items-center rounded-[24px] border-4 border-card shadow-[0_8px_24px_rgb(0_0_0/.18)] sm:size-28",
                profile.hasLogo
                  ? "bg-ink font-display text-[44px] leading-none text-volt sm:text-[52px]"
                  : "border-dashed bg-paper text-muted",
              )}
            >
              {profile.hasLogo ? (
                (profile.name || "?")[0].toUpperCase()
              ) : (
                <Icon name="camera" size={28} />
              )}
            </span>
            <span className="ml-auto flex flex-wrap gap-2 pb-1">
              {foundingNumber !== null && (
                <Badge tone="ink">
                  <Icon name="award" size={12} />
                  {copy.founding(foundingNumber)}
                </Badge>
              )}
              <Badge tone={profile.visibleOnDiscover ? "soft" : "line"}>
                <Icon
                  name={profile.visibleOnDiscover ? "eye" : "x"}
                  size={12}
                />
                {profile.visibleOnDiscover ? copy.onDiscover : copy.offDiscover}
              </Badge>
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <h2 className="m-0 font-display text-2xl leading-tight tracking-[-.02em] sm:text-[28px]">
              {profile.name}
            </h2>
            <span className="text-sm text-muted">
              {[profile.category, place].filter(Boolean).join(" · ")}
            </span>
          </div>
          <div className="flex divide-x divide-line border-y border-line py-3 text-center">
            <Stat value={stats.visitsLabel} label={copy.visits} />
            <Stat value={stats.rankLabel} label={copy.rank} />
          </div>
        </div>
      </Card>

      <SideGrid>
        <div className="flex min-w-0 flex-col gap-5">
          <Card className="gap-2">
            <SectionHead title={copy.about} />
            <p
              className={cn(
                "m-0 text-[15px] leading-relaxed",
                !profile.description && "text-muted",
              )}
            >
              {profile.description || copy.noDescription}
            </p>
          </Card>

          <Card className="gap-1">
            <SectionHead title={copy.location} />
            <Row icon="pin" label={labels.address} value={fullAddress} />
            <Row icon="map" label={labels.area} value={profile.area} />
            {profile.mapsUrl && (
              <a
                href={profile.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1.5 self-start text-sm font-semibold underline underline-offset-4"
              >
                {copy.openMap}
                <Icon name="arrowR" size={14} />
              </a>
            )}
          </Card>

          <Card className="gap-3">
            <SectionHead title={copy.hours}>
              <span className="text-[13px] text-muted">{labels.timezone}</span>
            </SectionHead>
            <div className="grid grid-cols-7 gap-1.5">
              {labels.days.map((day, index) => (
                <span
                  key={day}
                  className={cn(
                    "rounded-lg py-2 text-center text-xs font-semibold",
                    days[index] ? "bg-ink text-paper" : "bg-block text-muted",
                  )}
                >
                  {day}
                </span>
              ))}
            </div>
            <span className="text-[15px] font-semibold">
              {days.some(Boolean)
                ? `${clock(opens)} – ${clock(closes)}`
                : copy.closed}
            </span>
          </Card>
        </div>

        <div className="flex min-w-0 flex-col gap-5">
          <Card className="gap-1">
            <SectionHead title={copy.contact} />
            <Row icon="phone" label={labels.phone} value={profile.phone} />
            <Row icon="chat" label={labels.whatsapp} value={profile.whatsapp} />
            <Row icon="mail" label={labels.email} value={profile.email} />
          </Card>

          <Card className="gap-1">
            <SectionHead title={copy.online} />
            <Row
              icon="image"
              label={labels.instagram}
              value={handle ? `@${handle}` : ""}
              href={handle ? `https://instagram.com/${handle}` : undefined}
            />
            <Row
              icon="globe"
              label={labels.website}
              value={profile.websiteUrl.replace(/^https?:\/\//, "")}
              href={profile.websiteUrl || undefined}
            />
          </Card>
        </div>
      </SideGrid>
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <span className="flex flex-1 flex-col">
      <b className="font-display text-lg">{value}</b>
      <span className="text-xs text-muted">{label}</span>
    </span>
  );
}

/** One detail; a missing one links to the form instead of showing a blank. */
function Row({
  icon,
  label,
  value,
  href,
}: {
  icon: IconName;
  label: string;
  value: string;
  href?: string;
}) {
  const canEdit = useCanOpen()(venueRoutes.content);
  let shown: ReactNode = value;
  if (!value) {
    shown = (
      <span className="text-muted">
        {copy.notAdded}
        {canEdit && " · "}
        <SectionLink
          variant="text"
          size="sm"
          className="h-auto p-0 text-sm"
          href={venueRoutes.content}
        >
          {copy.addIt}
        </SectionLink>
      </span>
    );
  } else if (href) {
    shown = (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="underline underline-offset-4"
      >
        {value}
      </a>
    );
  }
  return (
    <div className="flex items-start gap-3 border-b border-line py-3 last:border-b-0">
      <span className="mt-0.5 text-muted">
        <Icon name={icon} size={18} />
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-xs text-muted">{label}</span>
        <span className="text-[15px] break-words">{shown}</span>
      </span>
    </div>
  );
}
