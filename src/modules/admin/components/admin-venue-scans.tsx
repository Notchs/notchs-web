"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { adminCustomerSearchRoute } from "@/config/routes";
import { ApiError } from "@/shared/lib/api-client";

import { adminContent } from "../content";
import { adminApi, type AdminVenueScans, type ScanRange } from "../lib/api";
import { useAdminQuery } from "../lib/use-admin-query";
import { LoadState, Panel, Pill, Table, Td } from "./admin-ui";
import { useCan } from "./use-can";

const copy = adminContent.venue.scans;

const VERIFIED = "verified";

const resultLabel = (result: string) =>
  copy.resultLabel[result] ?? result.replaceAll("_", " ");

/** India time, e.g. "25 Dec, 4:05 pm". */
const formatScanTime = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hourCycle: "h12",
    timeZone: "Asia/Kolkata",
  });

/** A venue's scan attempts. View-only; customers appear by @handle only. */
export function VenueScans({
  venueCode,
  onVenueMissing,
}: {
  venueCode: string;
  onVenueMissing: () => void;
}) {
  const [range, setRange] = useState<ScanRange>("7d");
  const fetcher = useCallback(
    () => adminApi.venueScans(venueCode, range),
    [venueCode, range],
  );
  const { data, error, refresh } = useAdminQuery(fetcher);

  const missing =
    error instanceof ApiError && error.code === "admin.venue_not_found";
  useEffect(() => {
    if (missing) onVenueMissing();
  }, [missing, onVenueMissing]);

  return (
    <section aria-labelledby="venue-scans" className="mt-8 grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="venue-scans" className="text-lg font-semibold">
          {copy.title}
        </h2>
        <RangeSwitch value={range} onChange={setRange} />
      </div>
      {!data ? (
        <LoadState error={error} onRetry={refresh} />
      ) : data.scan_totals.total_scans === 0 ? (
        <p className="py-10 text-center text-muted">{copy.empty[range]}</p>
      ) : (
        <>
          <Totals totals={data.scan_totals} />
          <Attempts data={data} />
        </>
      )}
    </section>
  );
}

function RangeSwitch({
  value,
  onChange,
}: {
  value: ScanRange;
  onChange: (range: ScanRange) => void;
}) {
  return (
    <fieldset className="flex gap-1 rounded-xl bg-block p-1">
      <legend className="sr-only">{copy.range}</legend>
      {copy.ranges.map((option) => (
        <label
          key={option.value}
          className="relative inline-flex min-h-10 cursor-pointer items-center rounded-lg px-4 text-sm text-muted hover:text-foreground has-checked:bg-card has-checked:font-semibold has-checked:text-foreground has-checked:shadow-[inset_0_0_0_1px_var(--line)] has-focus-visible:outline-2 has-focus-visible:outline-foreground"
        >
          <input
            type="radio"
            name="scan-range"
            value={option.value}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
            className="sr-only"
          />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}

function Totals({ totals }: { totals: AdminVenueScans["scan_totals"] }) {
  const { total_scans, verified } = totals;
  const cards = [
    { label: copy.attempts, value: total_scans },
    { label: copy.verified, value: verified },
    { label: copy.refused, value: total_scans - verified },
  ];
  const reasons = Object.entries(totals.refused).sort((a, b) => b[1] - a[1]);
  return (
    <>
      <dl className="grid gap-3 sm:grid-cols-3">
        {cards.map(({ label, value }) => (
          <Panel key={label} className="p-5">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="mt-3 font-display text-4xl leading-none font-extrabold tabular-nums">
              {value.toLocaleString("en-IN")}
            </dd>
          </Panel>
        ))}
      </dl>
      {reasons.length > 0 && (
        <div className="text-sm">
          <h3 className="mb-2 text-muted">{copy.reasons}</h3>
          <ul className="grid max-w-sm gap-1">
            {reasons.map(([reason, count]) => (
              <li key={reason} className="flex justify-between gap-4">
                <span>{resultLabel(reason)}</span>
                <b className="tabular-nums">{count.toLocaleString("en-IN")}</b>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

function Attempts({ data: { scans, scan_totals } }: { data: AdminVenueScans }) {
  const canOpenCustomers = useCan()("customers", "view");
  return (
    <>
      {scan_totals.total_scans > scans.length && (
        <p className="text-sm text-muted">
          {copy.newest(scans.length, scan_totals.total_scans)}
        </p>
      )}
      <Table head={copy.columns}>
        {scans.map((scan, index) => (
          <tr key={`${scan.received_at} ${index}`}>
            <Td className="whitespace-nowrap">
              {formatScanTime(scan.received_at)}
            </Td>
            <Td>
              <Pill tone={scan.scan_result === VERIFIED ? "good" : "plain"}>
                {resultLabel(scan.scan_result)}
              </Pill>
            </Td>
            <Td className="tabular-nums">{scan.notch_number ?? copy.none}</Td>
            <Td>
              {scan.customer_handle === null ? (
                <span className="text-muted">{copy.deletedCustomer}</span>
              ) : !canOpenCustomers ? (
                <span className="font-mono">@{scan.customer_handle}</span>
              ) : (
                <Link
                  href={adminCustomerSearchRoute(scan.customer_handle)}
                  prefetch={false}
                  className="font-mono underline underline-offset-2"
                >
                  @{scan.customer_handle}
                </Link>
              )}
            </Td>
            <Td className="font-mono">{scan.code ?? copy.none}</Td>
            <Td>{scan.counter_name ?? copy.none}</Td>
          </tr>
        ))}
      </Table>
    </>
  );
}
