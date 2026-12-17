"use client";

import { useRef, type ReactNode } from "react";

import { venueRoutes } from "@/config/routes";

import { content, pageTitles } from "../../content";
import { useAction } from "../../hooks/use-action";
import { useToast } from "../../hooks/use-toast";
import { useListing } from "../../hooks/use-venue-data";
import { useVenueDraft } from "../../hooks/use-venue-draft";
import { formatNumber } from "../../lib/format";
import {
  closesToday,
  hoursSummary,
  VENUE_PAGE_LIMITS,
} from "../../lib/venue-profile";
import { venueData } from "../../services/venue-data.service";
import type { ListingResponse, VenueProfile } from "../../types";
import { VenuePage } from "../shell/venue-page";
import { Badge } from "../ui/badges";
import { Button, ButtonLink } from "../ui/button";
import { Card, Grid, Overline, SectionHead, SideGrid } from "../ui/card";
import { Chip, SelectField, TextField } from "../ui/controls";
import { ErrorState, PageSkeleton } from "../ui/states";
import { MapPreview } from "./map-preview";

const copy = content.listing;
const PHOTO_TYPES = ["image/jpeg", "image/png"];
/** The tile has room for this many tags. */
const TILE_TAGS = 2;

/**
 * The venue's tile on the customer map. The details are the same draft as
 * Edit venue page and Venue profile, so a change shows in all three.
 */
export function ListingScreen() {
  const { profile, error, retry } = useVenueDraft();
  const listing = useListing();
  const live = profile?.visibleOnDiscover;
  return (
    <VenuePage
      example
      title={pageTitles.listing}
      scenarioPage="listing"
      actions={
        profile && (
          <Badge tone={live ? "volt" : "soft"}>
            <span className="size-2 rounded-full bg-ink" />
            <span className="max-wide:hidden">
              {live ? copy.live : copy.hidden}
            </span>
            {live && <span className="wide:hidden">{copy.liveShort}</span>}
          </Badge>
        )
      }
      primary={<SaveButton />}
    >
      {error ? (
        <ErrorState onRetry={retry} />
      ) : !profile || listing.isLoading ? (
        <PageSkeleton />
      ) : (
        <SideGrid width="400px">
          <div className="flex min-w-0 flex-col gap-4">
            {/* Photos need file storage, which the API doesn't have yet. */}
            {listing.data && (
              <TilePhoto photo={listing.data.photo} onSent={listing.refresh} />
            )}
            <Details profile={profile} />
          </div>
          <div className="flex min-w-0 flex-col gap-4">
            <Overline className="text-xs">{copy.previewTitle}</Overline>
            <MapPreview
              venue={profile.name}
              neighbours={listing.data?.neighbours}
            >
              <Tile profile={profile} listing={listing.data} />
            </MapPreview>
            {listing.data && <TileStats listing={listing.data} />}
          </div>
        </SideGrid>
      )}
    </VenuePage>
  );
}

function SaveButton({ full }: { full?: boolean }) {
  const { isDirty, errors, isPublishing, publish } = useVenueDraft();
  const blocked = !isDirty || isPublishing || Object.keys(errors).length > 0;
  return (
    <Button
      variant="primary"
      size={full ? "md" : "sm"}
      full={full}
      disabled={blocked}
      onClick={publish}
    >
      {copy.save}
    </Button>
  );
}

function TilePhoto({
  photo,
  onSent,
}: {
  photo: ListingResponse["photo"];
  onSent: () => void;
}) {
  const picker = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const { run, isBusy } = useAction();

  const send = async (file: File | undefined) => {
    if (!file) return;
    if (!PHOTO_TYPES.includes(file.type)) {
      toast(copy.uploadTypeError);
      return;
    }
    if (await run(() => venueData.uploadTilePhoto(file))) onSent();
  };

  return (
    <Card className="gap-3.5 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <span className="flex min-w-50 flex-1 flex-col gap-1">
          <h2 className="m-0 text-[17px] font-semibold">{copy.photoTitle}</h2>
          <span className="text-sm text-muted">{copy.photoIntro}</span>
        </span>
        <Badge tone={photo.inReview ? "ink" : "soft"}>
          {photo.inReview ? copy.inReview : copy.approved(photo.approvedOn)}
        </Badge>
      </div>
      <div className="grid aspect-[4/3] w-full place-items-center rounded-xl bg-graphite text-sm text-stone-light">
        {copy.photoPlaceholder}
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        <input
          ref={picker}
          type="file"
          accept={PHOTO_TYPES.join(",")}
          aria-label={copy.upload}
          className="hidden"
          onChange={(event) => {
            void send(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
        <Button
          disabled={isBusy}
          className="max-sm:w-full"
          onClick={() => picker.current?.click()}
        >
          {copy.upload}
        </Button>
        <span className="text-[13px] text-muted">{copy.uploadHint}</span>
      </div>
      {photo.inReview && (
        <p
          role="status"
          className="m-0 rounded-[10px] bg-block px-3.5 py-3 text-sm"
        >
          <b>{copy.reviewTitle}</b> {copy.reviewBody}
        </p>
      )}
      <ul className="m-0 list-disc pl-4.5 text-[13px] leading-[1.6] text-muted">
        {copy.rules.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ul>
    </Card>
  );
}

function Details({ profile }: { profile: VenueProfile }) {
  const { options, errors, update } = useVenueDraft();
  const areas = [
    ...new Set([profile.area, ...(options?.areaOptions ?? [])]),
  ].filter(Boolean);
  return (
    <Card className="gap-3.5 p-5">
      <h2 className="m-0 text-[17px] font-semibold">{copy.details}</h2>
      <Grid columns={2} className="gap-3.5">
        <TextField
          label={copy.name}
          error={errors.name}
          value={profile.name}
          onChange={(event) => update({ name: event.target.value })}
        />
        <SelectField
          label={copy.category}
          hint={
            options?.categoryEditable
              ? copy.categoryHint
              : content.venuePage.profileEditor.categoryLocked
          }
          options={options?.categories ?? [profile.category]}
          disabled={!options?.categoryEditable}
          value={profile.category}
          onChange={(event) => update({ category: event.target.value })}
        />
        <SelectField
          label={copy.area}
          options={areas}
          value={profile.area}
          onChange={(event) => update({ area: event.target.value })}
        />
        <div className="flex min-w-0 flex-col gap-1.5">
          <span className="text-sm font-semibold">{copy.hours}</span>
          <span className="flex min-h-[46px] items-center rounded-[10px] bg-block px-3.5 py-2.5 text-[15px]">
            {hoursSummary(profile.hours)}
          </span>
          <ButtonLink
            variant="text"
            size="sm"
            className="h-7 self-start px-0 text-[13px]"
            href={venueRoutes.profile}
          >
            {copy.editHours}
          </ButtonLink>
        </div>
      </Grid>
      <TextField
        label={copy.address}
        error={errors.address}
        value={profile.address}
        onChange={(event) => update({ address: event.target.value })}
      />
      <TextField
        label={copy.tagline}
        aside={`${profile.tagline.length} / ${VENUE_PAGE_LIMITS.tagline}`}
        error={errors.tagline}
        maxLength={VENUE_PAGE_LIMITS.tagline}
        value={profile.tagline}
        onChange={(event) => update({ tagline: event.target.value })}
      />
      <fieldset className="m-0 border-0 p-0">
        <legend className="mb-2 text-sm font-semibold">{copy.tags}</legend>
        <div className="flex flex-wrap gap-2">
          {(options?.amenityOptions ?? []).map((tag) => {
            const on = profile.amenities.includes(tag);
            return (
              <Chip
                key={tag}
                selected={on}
                className="h-9 px-3 font-semibold max-sm:h-10"
                onClick={() =>
                  update({
                    amenities: on
                      ? profile.amenities.filter((item) => item !== tag)
                      : [...profile.amenities, tag],
                  })
                }
              >
                {tag}
              </Chip>
            );
          })}
        </div>
      </fieldset>
      <div className="sm:hidden">
        <SaveButton full />
      </div>
    </Card>
  );
}

function Tile({
  profile,
  listing,
}: {
  profile: VenueProfile;
  listing: ListingResponse | undefined;
}) {
  const closes = closesToday(profile.hours);
  let badge: ReactNode = null;
  if (listing?.rankBadge) {
    badge = (
      <Badge tone="volt" className="absolute top-3 left-3">
        {listing.rankBadge}
      </Badge>
    );
  }
  return (
    <>
      <div className="relative h-32.5 bg-[repeating-linear-gradient(120deg,#2a2a33_0_18px,#24242c_18px_36px)]">
        {badge}
        <span className="absolute right-3 bottom-2.5 text-[11px] text-stone-light">
          {copy.yourPhoto}
        </span>
      </div>
      <div className="flex flex-col gap-2 px-4 py-3.5">
        <span className="flex items-baseline justify-between gap-2">
          <b className="min-w-0 truncate font-display text-lg font-normal tracking-[-.02em]">
            {profile.name || content.venuePage.preview.placeholderName}
          </b>
          {listing?.distance && (
            <span className="flex-none font-mono text-xs text-muted">
              {listing.distance}
            </span>
          )}
        </span>
        <span className="text-[13px] text-muted">
          {[
            profile.category,
            profile.area,
            closes ? copy.openTill(closes) : content.venuePage.preview.closed,
          ]
            .filter(Boolean)
            .join(" · ")}
        </span>
        {profile.tagline && <span className="text-sm">{profile.tagline}</span>}
        <span className="flex flex-wrap gap-1.5">
          {listing?.visitsBadge && (
            <Badge tone="ink">{listing.visitsBadge}</Badge>
          )}
          {listing?.rewardBadge && <Badge>{listing.rewardBadge}</Badge>}
          {profile.amenities.slice(0, TILE_TAGS).map((tag) => (
            <Badge key={tag} tone="line">
              {tag}
            </Badge>
          ))}
        </span>
      </div>
    </>
  );
}

function TileStats({ listing }: { listing: ListingResponse }) {
  const { stats } = listing;
  return (
    <Card className="gap-3.5 p-5">
      <SectionHead title={copy.statsTitle(listing.period)} />
      <div className="grid grid-cols-2 gap-3.5">
        {[
          { value: stats.shown, label: copy.stats.shown },
          { value: stats.taps, label: copy.stats.taps },
          { value: stats.directions, label: copy.stats.directions },
          { value: stats.saves, label: copy.stats.saves },
        ].map((item) => (
          <span key={item.label} className="flex flex-col">
            <b className="font-display text-xl font-normal tracking-[-.02em]">
              {formatNumber(item.value)}
            </b>
            <span className="text-xs text-muted">{item.label}</span>
          </span>
        ))}
      </div>
    </Card>
  );
}
