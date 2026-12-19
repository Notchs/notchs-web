"use client";

import { venueRoutes } from "@/config/routes";

import { content } from "../../content";
import { useSession } from "../../hooks/use-session";
import { useVenueDraft } from "../../hooks/use-venue-draft";
import { formatNumber } from "../../lib/format";
import type { VenueOff } from "../../types";
import { MapPreview } from "./map-preview";
import { Badge } from "@/shared/components/dashboard/badges";
import { ButtonLink } from "@/shared/components/dashboard/button";
import {
  Card,
  Grid,
  Overline,
  SideGrid,
} from "@/shared/components/dashboard/card";
import { MetricCard } from "@/shared/components/dashboard/metric-card";

const copy = content.overview.off;

/** Across the top of Overview once Notchs has stopped here. */
export function OffBar({ off }: { off: VenueOff }) {
  return (
    <div
      role="status"
      className="flex flex-none flex-wrap items-center gap-x-3.5 gap-y-2 bg-ink px-4 py-3 text-sm text-paper sm:px-6"
    >
      <span className="min-w-60 flex-1">
        <b className="text-volt">{copy.bar}</b> {copy.barBody}{" "}
        <b className="text-volt">{copy.barAsks(off.asks)}</b> {copy.barEnd}
      </span>
      <ButtonLink variant="volt" size="sm" href={venueRoutes.billing}>
        {copy.restart}
      </ButtonLink>
    </div>
  );
}

/** Overview while Notchs is off: no numbers, only what's waiting. */
export function OffOverview({ off }: { off: VenueOff }) {
  const session = useSession().data?.session;
  const { profile } = useVenueDraft();
  const venue = session?.venueName ?? "";
  return (
    <SideGrid width="400px">
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-col items-start gap-3 rounded-[10px] border-[1.5px] border-dashed border-ink/20 bg-[repeating-linear-gradient(135deg,transparent_0_10px,rgb(15_15_20/0.025)_10px_20px)] p-5 sm:p-6.5">
          <h2 className="m-0 font-display text-[19px] leading-[1.25] tracking-[-.02em] sm:text-[22px]">
            {copy.title(venue)}
          </h2>
          <p className="m-0 max-w-[60ch] text-muted">
            {copy.body(off.pinRemovedOn)}
          </p>
          <ButtonLink
            variant="primary"
            href={venueRoutes.billing}
            className="max-sm:hidden"
          >
            {copy.restart}
          </ButtonLink>
        </div>
        <Overline className="text-xs">{copy.missing}</Overline>
        <Grid columns={3} className="gap-3">
          <MetricCard label={copy.asks} value={off.asks} foot={copy.asksFoot} />
          <MetricCard
            label={copy.frozen}
            value={formatNumber(off.frozenGuests)}
            foot={copy.frozenFoot(formatNumber(off.frozenPoints))}
          />
          <MetricCard
            label={copy.unlocked}
            value={off.unlockedRewards}
            foot={copy.unlockedFoot}
          />
        </Grid>
        <Card className="gap-1.5 border-0 bg-block px-5 py-4.5">
          <b className="text-[15px]">{copy.hiddenTitle}</b>
          <span className="text-sm">{copy.hiddenBody}</span>
        </Card>
      </div>

      <div className="flex min-w-0 flex-col gap-3">
        <Overline className="text-xs">{copy.seen}</Overline>
        <MapPreview venue={venue} greyed>
          <div className="flex flex-col items-start gap-2 p-4">
            <b className="font-display text-lg tracking-[-.02em] text-muted">
              {venue}
            </b>
            <span className="text-[13px] text-muted">
              {[profile?.category, profile?.area].filter(Boolean).join(" · ")}
            </span>
            <Badge>{copy.tileBadge}</Badge>
            <span className="text-[13px] text-muted">
              {copy.tileBody(formatNumber(off.frozenGuests))}
            </span>
            {/* A picture of the customer's button, not one for the venue. */}
            <span className="inline-flex h-10 items-center rounded-[10px] bg-ink px-3.5 text-sm font-semibold text-volt">
              {copy.tileAsk}
            </span>
          </div>
        </MapPreview>
        <span className="text-[13px] text-muted">{copy.tileNote}</span>
      </div>
    </SideGrid>
  );
}
