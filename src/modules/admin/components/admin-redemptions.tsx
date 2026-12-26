"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";

import { adminRoutes, adminVenueRoute } from "@/config/routes";
import { ApiError } from "@/shared/lib/api-client";

import { adminContent, adminSectionByKey } from "../content";
import { adminApi, type AdminRedemption } from "../lib/api";
import { todayInIndia } from "../lib/audit-log";
import {
  cleanHandle,
  cleanVenueCode,
  daysForAddress,
  isHandle,
  isVenueCode,
  readRedemptionsAddress,
  redemptionsHref,
  shownDays,
  toRedemptionsQuery,
  type RedemptionFilters,
} from "../lib/redemptions";
import { useAdminQuery } from "../lib/use-admin-query";
import { AdminPageHeader } from "./admin-page-header";
import {
  AdminButton,
  DateBox,
  LoadState,
  Pager,
  Pill,
  SearchBox,
  SelectBox,
  Table,
  Td,
  formatDateTime,
} from "./admin-ui";
import { RedemptionTotals, reasonLabel } from "./redemption-totals";
import { useCan } from "./use-can";

const copy = adminContent.redemptions;

/** Every venue's reward claims, newest first. View-only: a team decision. */
export function AdminRedemptions() {
  const { label, description } = adminSectionByKey("redemptions");
  return (
    <>
      <AdminPageHeader title={label} description={description} />
      <Redemptions />
    </>
  );
}

function Redemptions() {
  const router = useRouter();
  const [today] = useState(todayInIndia);
  // The address holds the filters, so a view can be shared and Back works.
  const search = useSearchParams().toString();
  const { filters, page } = useMemo(
    () => readRedemptionsAddress(new URLSearchParams(search)),
    [search],
  );
  const fetcher = useCallback(
    () => adminApi.redemptions(toRedemptionsQuery(filters, page)),
    [filters, page],
  );
  const { data, error, isLoading, refresh } = useAdminQuery(fetcher);

  const refusal = error instanceof ApiError ? error : null;
  const loggedOut = refusal?.status === 401;
  useEffect(() => {
    if (loggedOut) router.replace(adminRoutes.login);
  }, [loggedOut, router]);

  if (refusal?.status === 403) {
    return (
      <p className="py-4 text-center text-muted">{adminContent.noAccess}</p>
    );
  }

  const apply = (next: RedemptionFilters) => {
    const href = redemptionsHref(next);
    if (href === redemptionsHref(filters, page)) refresh();
    else router.push(href, { scroll: false });
  };
  const rangeMessage =
    refusal?.code === "admin.range_invalid" ? refusal.message : null;
  const problem =
    refusal?.code === "validation_error"
      ? copy.checkFilters
      : refusal?.code === "admin.venue_not_found"
        ? adminContent.venue.notFound
        : null;

  return (
    <>
      <div className="mb-6">
        <RedemptionTotals totals={data?.totals} isLoading={isLoading} />
        {filters.status && data && (
          <p className="mt-2 text-sm text-muted">{copy.totalsNote}</p>
        )}
      </div>
      <FilterBar
        filters={filters}
        today={today}
        rangeMessage={rangeMessage}
        onApply={apply}
      />
      {problem ? (
        <p role="alert" className="py-10 text-center font-semibold">
          {problem}
        </p>
      ) : rangeMessage ? null : !data ? (
        <LoadState error={loggedOut ? null : error} onRetry={refresh} />
      ) : (
        <>
          {data.items.length === 0 ? (
            <p className="py-10 text-center text-muted">{copy.empty}</p>
          ) : (
            <Table head={copy.columns}>
              {data.items.map((claim) => (
                <ClaimRow key={claim.redemption_code} claim={claim} />
              ))}
            </Table>
          )}
          {data.total > 0 && (
            <Pager
              page={data.page}
              pages={data.pages}
              total={data.total}
              onPage={(next) =>
                router.push(redemptionsHref(filters, next), { scroll: false })
              }
            />
          )}
        </>
      )}
    </>
  );
}

/** The result applies straight away; dates and text with the button or Enter. */
function FilterBar({
  filters,
  today,
  rangeMessage,
  onApply,
}: {
  filters: RedemptionFilters;
  today: string;
  /** Why the API refused the dates. */
  rangeMessage: string | null;
  onApply: (filters: RedemptionFilters) => void;
}) {
  const toDraft = (from: RedemptionFilters) => ({
    ...from,
    ...shownDays(from, today),
  });
  const [draft, setDraft] = useState(() => toDraft(filters));
  const [message, setMessage] = useState<string | null>(null);

  // Back, or a link, changed the address: show its filters.
  const [shown, setShown] = useState(filters);
  if (shown !== filters) {
    setShown(filters);
    setDraft(toDraft(filters));
    setMessage(null);
  }

  const apply = (next: RedemptionFilters) => {
    setDraft(next);
    const venue_code = cleanVenueCode(next.venue_code);
    const handle = cleanHandle(next.handle);
    if (venue_code && !isVenueCode(venue_code))
      return setMessage(copy.venueInvalid);
    if (handle && !isHandle(handle)) return setMessage(copy.handleInvalid);
    setMessage(null);

    const applied = {
      ...next,
      venue_code,
      handle,
      ...daysForAddress(next, today),
    };
    setDraft(toDraft(applied));
    onApply(applied);
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    apply(draft);
  };

  return (
    <form onSubmit={submit} noValidate className="mb-4 grid gap-3">
      <div className="flex flex-wrap items-end gap-3">
        <SearchBox
          label={copy.venueCode}
          value={draft.venue_code}
          onChange={(venue_code) => setDraft({ ...draft, venue_code })}
        />
        <SelectBox
          label={copy.result}
          value={draft.status}
          options={copy.statusOptions}
          onChange={(status) => apply({ ...draft, status })}
        />
        <SearchBox
          label={copy.handle}
          value={draft.handle}
          onChange={(handle) => setDraft({ ...draft, handle })}
        />
        <div className="grid gap-1">
          <div className="flex flex-wrap items-end gap-3">
            <DateBox
              label={copy.since}
              value={draft.since}
              onChange={(since) => setDraft({ ...draft, since })}
            />
            <DateBox
              label={copy.until}
              value={draft.until}
              onChange={(until) => setDraft({ ...draft, until })}
            />
          </div>
          {rangeMessage && (
            <p role="alert" className="text-sm font-semibold">
              {rangeMessage}
            </p>
          )}
        </div>
        <AdminButton type="submit" tone="dark">
          {copy.apply}
        </AdminButton>
      </div>
      {message && (
        <p role="alert" className="text-sm font-semibold">
          {message}
        </p>
      )}
    </form>
  );
}

const resultTone = (status: string) =>
  status === "given" ? "good" : status === "rejected" ? "warn" : "plain";

function ClaimRow({ claim }: { claim: AdminRedemption }) {
  const canOpenVenues = useCan()("venues", "view");
  return (
    <tr>
      <Td className="whitespace-nowrap">{formatDateTime(claim.claimed_at)}</Td>
      <Td className="min-w-36">
        {canOpenVenues ? (
          <Link
            href={adminVenueRoute(claim.venue_code)}
            prefetch={false}
            className="font-semibold underline underline-offset-2"
          >
            {claim.venue_name}
          </Link>
        ) : (
          claim.venue_name
        )}
      </Td>
      <Td className="min-w-28">{claim.reward_name}</Td>
      <Td className="min-w-40">
        {claim.customer_handle === null ? (
          <span className="text-muted">{copy.deletedCustomer}</span>
        ) : (
          <span className="font-mono break-all">@{claim.customer_handle}</span>
        )}
      </Td>
      <Td className="tabular-nums">{claim.points.toLocaleString("en-IN")}</Td>
      <Td>
        <Pill tone={resultTone(claim.status)}>
          {copy.statusLabel[claim.status] ?? claim.status}
        </Pill>
        {claim.reject_reason && (
          <span className="mt-1 block text-xs text-muted">
            {reasonLabel(claim.reject_reason)}
          </span>
        )}
      </Td>
      <Td className="whitespace-nowrap">
        {claim.closed_at ? formatDateTime(claim.closed_at) : copy.none}
      </Td>
    </tr>
  );
}
