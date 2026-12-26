"use client";

import Link from "next/link";
import { useCallback, useEffect } from "react";

import { ApiError } from "@/shared/lib/api-client";

import { adminContent } from "../content";
import { adminApi } from "../lib/api";
import { redemptionsHref } from "../lib/redemptions";
import { useAdminQuery } from "../lib/use-admin-query";
import { LoadState, formatDate } from "./admin-ui";
import { RedemptionTotals } from "./redemption-totals";
import { useCan } from "./use-can";

const copy = adminContent.redemptions.venue;

type VenueRedemptionsProps = { venueCode: string; onVenueMissing: () => void };

/** A venue's reward claims in the last 30 days, for people who can view them. */
export function VenueRedemptions(props: VenueRedemptionsProps) {
  return useCan()("redemptions", "view") ? <Summary {...props} /> : null;
}

function Summary({ venueCode, onVenueMissing }: VenueRedemptionsProps) {
  const fetcher = useCallback(
    () => adminApi.venueRedemptions(venueCode),
    [venueCode],
  );
  const { data, error, refresh } = useAdminQuery(fetcher);

  const missing =
    error instanceof ApiError && error.code === "admin.venue_not_found";
  useEffect(() => {
    if (missing) onVenueMissing();
  }, [missing, onVenueMissing]);

  return (
    <section aria-labelledby="venue-redemptions" className="mt-8 grid gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="venue-redemptions" className="text-lg font-semibold">
            {copy.title}
          </h2>
          <p className="text-sm text-muted">
            {data
              ? copy.days(formatDate(data.since), formatDate(data.until))
              : copy.period}
          </p>
        </div>
        <Link
          href={redemptionsHref({ venue_code: venueCode })}
          prefetch={false}
          className="inline-flex min-h-10 items-center text-sm font-semibold underline underline-offset-2"
        >
          {copy.seeAll}
        </Link>
      </div>
      {!data ? (
        <LoadState error={error} onRetry={refresh} />
      ) : (
        <>
          {data.warnings.length > 0 && (
            <ul aria-label={copy.warnings} className="grid gap-2">
              {data.warnings.map(({ kind, message }) => (
                <li
                  key={kind}
                  className="rounded-xl border border-amber-500/60 bg-amber-500/10 px-4 py-3 text-sm"
                >
                  {message}
                </li>
              ))}
            </ul>
          )}
          <RedemptionTotals totals={data.totals} />
        </>
      )}
    </section>
  );
}
