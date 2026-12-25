"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useMemo, useState } from "react";

import { content, pageTitles } from "../../content";
import { usePagedRows } from "../../hooks/use-data-table";
import { useVisits } from "../../hooks/use-venue-data";
import { useToast } from "@/shared/components/dashboard/toast";
import { exportVisitsCsv } from "../../lib/exports";
import { formatDay, formatNumber, formatTime } from "../../lib/format";
import { signedPoints, visitKind } from "../../lib/visits";
import type { VisitInsights, VisitKind, VisitsResponse } from "../../types";
import { Columns } from "../charts/columns";
import { RangePicker } from "../shell/range-picker";
import { VenuePage } from "../shell/venue-page";
import { Badge } from "@/shared/components/dashboard/badges";
import { Button } from "@/shared/components/dashboard/button";
import {
  Card,
  Grid,
  SectionHead,
  SideGrid,
} from "@/shared/components/dashboard/card";
import { Chip, SearchField } from "@/shared/components/dashboard/controls";
import { MetricCard } from "@/shared/components/dashboard/metric-card";
import { QueryBoundary } from "../ui/query-boundary";
import {
  ClickableRow,
  Pager,
  Table,
  TableWrap,
  Td,
  Th,
} from "@/shared/components/dashboard/table";
import { VisitDrawer } from "./visit-drawer";

const copy = content.visits;
const PAGE_SIZE = 10;
/** The customer comes from the URL, so only a well-formed ID is used. */
const GUEST_ID = /^(G-[0-9A-F]{4}|#\d{1,6})$/;

type Group = keyof typeof copy.groups;
const GROUP_KINDS: Record<Exclude<Group, "all">, VisitKind[]> = {
  verified: ["Verified"],
  fresh: ["New"],
  repeat: ["Repeat"],
  rewards: ["Reward claimed", "Reward given"],
  notCounted: ["Not counted"],
};
const GROUPS = Object.keys(GROUP_KINDS) as Exclude<Group, "all">[];

export function VisitsScreen() {
  const query = useVisits();
  return (
    <VenuePage
      hiddenWhenOff
      title={pageTitles.visits}
      scenarioPage="visits"
      actions={<RangePicker />}
    >
      <QueryBoundary query={query}>
        {(data) => (
          <>
            <Metrics data={data} />
            {data.insights && <Trends insights={data.insights} />}
            <History data={data} />
            <p className="m-0 text-[13px] text-muted">{copy.privacy}</p>
          </>
        )}
      </QueryBoundary>
    </VenuePage>
  );
}

function Metrics({ data }: { data: VisitsResponse }) {
  const { funnel, insights } = data;
  const labels = copy.metrics;
  const verified = (
    <MetricCard
      label={labels.verified.label}
      tip={labels.verified.tip}
      value={formatNumber(funnel.verified)}
    />
  );
  const notCounted = (
    <MetricCard
      label={labels.notCounted.label}
      foot={labels.notCounted.foot}
      tip={labels.notCounted.tip}
      value={formatNumber(Math.max(0, funnel.attempts - funnel.verified))}
    />
  );

  if (!insights) {
    return (
      <Grid columns={3} className="gap-3">
        <MetricCard
          label={labels.attempts.label}
          foot={labels.attempts.foot}
          value={formatNumber(funnel.attempts)}
        />
        {verified}
        {notCounted}
      </Grid>
    );
  }

  const { customers, newCustomers, returningPeople } = insights;
  const share = (part: number) =>
    funnel.verified ? Math.round((100 * part) / funnel.verified) : 0;
  return (
    <Grid columns={6} className="gap-3">
      {verified}
      <MetricCard
        label={labels.customers.label}
        foot={labels.customers.foot}
        value={formatNumber(customers)}
      />
      <MetricCard
        label={labels.fresh.label}
        foot={labels.fresh.foot(share(newCustomers))}
        value={formatNumber(newCustomers)}
      />
      <MetricCard
        label={labels.repeat.label}
        foot={labels.repeat.foot(returningPeople)}
        value={formatNumber(funnel.verified - newCustomers)}
      />
      <MetricCard
        label={labels.perCustomer.label}
        foot={labels.perCustomer.foot}
        value={customers ? (funnel.verified / customers).toFixed(2) : copy.none}
      />
      {notCounted}
    </Grid>
  );
}

function Trends({ insights }: { insights: VisitInsights }) {
  const busiest = Math.max(...insights.hours.map((row) => row.visits));
  return (
    <SideGrid width="400px">
      <Card className="gap-3.5 p-5">
        <SectionHead title={copy.trendTitle}>
          <span className="text-[13px] text-muted">{insights.trendNote}</span>
        </SectionHead>
        <Columns
          label={copy.trendTitle}
          items={insights.weeks.map((week) => ({
            label: week.label,
            value: week.visits,
            valueLabel: formatNumber(week.visits),
            muted: week.partial,
          }))}
        />
      </Card>
      <Card className="gap-3 p-5">
        <SectionHead title={copy.hoursTitle} />
        <Columns
          dense
          height={130}
          label={copy.hoursLabel}
          axis={copy.hoursAxis}
          items={insights.hours.map((row) => ({
            label: copy.hour(row.hour),
            value: row.visits,
            // The quieter hours step back, so the rush stands out.
            muted: row.visits < busiest * 0.75,
          }))}
        />
        <span className="text-[13px] text-muted">{insights.hoursNote}</span>
      </Card>
    </SideGrid>
  );
}

function History({ data }: { data: VisitsResponse }) {
  const toast = useToast();
  const guestParam = useSearchParams().get("guest");
  const [search, setSearch] = useState(
    guestParam && GUEST_ID.test(guestParam) ? guestParam : "",
  );
  const [group, setGroup] = useState<Group>("all");
  const [openRef, setOpenRef] = useState<string | null>(null);
  const closeDrawer = useCallback(() => setOpenRef(null), []);

  const { visits } = data;
  const all = useMemo(
    () => visits.map((visit) => ({ visit, kind: visitKind(visit) })),
    [visits],
  );
  const groups = GROUPS.filter((key) =>
    all.some((row) => GROUP_KINDS[key].includes(row.kind)),
  );
  // Points arrive with the rewards API; without them the columns stay away.
  const hasPoints = visits.some((visit) => visit.points != null);
  const rows = useMemo(() => {
    const wanted = search.trim().toLowerCase();
    return all.filter(
      ({ visit, kind }) =>
        (group === "all" || GROUP_KINDS[group].includes(kind)) &&
        (!wanted || visit.guestId.toLowerCase().includes(wanted)),
    );
  }, [all, group, search]);
  const { page, pageCount, pageRows, setPage } = usePagedRows(rows, PAGE_SIZE);
  const open = visits.find((visit) => visit.reference === openRef);
  const c = copy.columns;

  const pager = (
    <Pager
      page={page}
      pageCount={pageCount}
      pageSize={PAGE_SIZE}
      total={rows.length}
      onPage={setPage}
    />
  );

  return (
    <>
      <Card className="gap-0 p-0">
        <div className="flex flex-wrap items-center gap-2.5 border-b border-line p-4">
          <h2 className="m-0 mr-2 text-base font-semibold">
            {copy.historyTitle}
          </h2>
          <SearchField
            label={copy.search}
            value={search}
            className="max-sm:w-full sm:w-55"
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(0);
            }}
          />
          <div
            role="group"
            aria-label={copy.filterLabel}
            className="flex flex-wrap gap-1.5"
          >
            {(["all", ...groups] as Group[]).map((key) => (
              <Chip
                key={key}
                selected={group === key}
                className="h-9 px-3 font-semibold"
                onClick={() => {
                  setGroup(key);
                  setPage(0);
                }}
              >
                {copy.groups[key]}
              </Chip>
            ))}
          </div>
          <Button
            size="sm"
            icon="download"
            className="ml-auto text-sm"
            onClick={() => {
              exportVisitsCsv(rows.map((row) => row.visit));
              toast(content.common.exportDone);
            }}
          >
            {copy.exportCsv}
          </Button>
        </div>

        {rows.length === 0 && (
          <p className="m-0 px-4 py-8 text-sm text-muted">{copy.empty}</p>
        )}

        {rows.length > 0 && (
          <>
            <TableWrap className="max-sm:hidden">
              <Table className="text-sm">
                <thead>
                  <tr>
                    <Th>{c.when}</Th>
                    <Th>{c.customer}</Th>
                    {hasPoints && <Th>{c.visit}</Th>}
                    <Th>{c.kind}</Th>
                    {hasPoints && <Th>{c.points}</Th>}
                    {hasPoints && <Th>{c.balance}</Th>}
                    <Th>{c.note}</Th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map(({ visit, kind }) => (
                    <ClickableRow
                      key={visit.reference}
                      selected={visit.reference === openRef}
                      onOpen={() => setOpenRef(visit.reference)}
                    >
                      <Td className="font-mono text-[13px] whitespace-nowrap">
                        {formatDay(visit.receivedAt)} ·{" "}
                        {formatTime(visit.receivedAt)}
                      </Td>
                      <Td className="font-mono">{visit.guestId}</Td>
                      {hasPoints && (
                        <Td className="font-mono">
                          {visit.visitNumber != null
                            ? copy.visitNumber(visit.visitNumber)
                            : copy.none}
                        </Td>
                      )}
                      <Td>
                        <Badge tone={content.visitKindTones[kind]}>
                          {kind}
                        </Badge>
                      </Td>
                      {hasPoints && (
                        <Td
                          className={`font-mono ${visit.points ? "" : "text-muted"}`}
                        >
                          {visit.points != null
                            ? signedPoints(visit.points)
                            : copy.none}
                        </Td>
                      )}
                      {hasPoints && (
                        <Td className="font-mono">
                          {visit.balance ?? copy.none}
                        </Td>
                      )}
                      <Td className="min-w-45 text-muted">{visit.detail}</Td>
                    </ClickableRow>
                  ))}
                </tbody>
              </Table>
            </TableWrap>

            <ul className="m-0 flex list-none flex-col divide-y divide-line p-0 sm:hidden">
              {pageRows.map(({ visit, kind }) => (
                <li key={visit.reference}>
                  <button
                    type="button"
                    onClick={() => setOpenRef(visit.reference)}
                    className="flex w-full cursor-pointer flex-col gap-1.5 px-4 py-3 text-left active:bg-ink/5"
                  >
                    <span className="flex w-full items-center gap-2">
                      <b className="flex-1 font-mono text-[15px] font-normal">
                        {visit.guestId}
                      </b>
                      {visit.points != null && (
                        <span
                          className={`font-mono text-sm ${visit.points ? "" : "text-muted"}`}
                        >
                          {signedPoints(visit.points)}
                        </span>
                      )}
                    </span>
                    <span className="flex flex-wrap items-center gap-2 text-xs text-muted">
                      <Badge tone={content.visitKindTones[kind]}>{kind}</Badge>
                      <span className="font-mono">
                        {formatDay(visit.receivedAt)} ·{" "}
                        {formatTime(visit.receivedAt)}
                      </span>
                      {visit.visitNumber != null &&
                        content.overview.visitNumber(visit.visitNumber)}
                    </span>
                    {visit.detail && (
                      <span className="text-[13px] text-muted">
                        {visit.detail}
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
            {pager}
          </>
        )}
      </Card>
      {open && <VisitDrawer visit={open} onClose={closeDrawer} />}
    </>
  );
}
