"use client";

import { useState } from "react";

import { venueRoutes } from "@/config/routes";

import { content, pageTitles } from "../../content";
import { useAction } from "../../hooks/use-action";
import { useSession } from "../../hooks/use-session";
import { useToast } from "@/shared/components/dashboard/toast";
import { useRevenue } from "../../hooks/use-venue-data";
import { exportRevenueCsv } from "../../lib/exports";
import { digitsToNumber, formatNumber, formatRupees } from "../../lib/format";
import { estimateRevenue } from "../../lib/revenue";
import { venueData } from "../../services/venue-data.service";
import type { RevenueResponse } from "../../types";
import { ChartLegend, chartColors } from "../charts/chart-frame";
import { Columns } from "../charts/columns";
import { VenuePage } from "../shell/venue-page";
import { Badge } from "@/shared/components/dashboard/badges";
import { Button } from "@/shared/components/dashboard/button";
import {
  Card,
  Grid,
  Overline,
  SectionHead,
  SideGrid,
} from "@/shared/components/dashboard/card";
import { TextField } from "@/shared/components/dashboard/controls";
import { MetricCard } from "@/shared/components/dashboard/metric-card";
import { QueryBoundary } from "../ui/query-boundary";
import { Banner } from "@/shared/components/dashboard/states";
import { Table, TableWrap, Td, Th } from "@/shared/components/dashboard/table";
import { SectionLink } from "../ui/section-link";

const copy = content.revenue;
const BILL_DIGITS = 5;
const SALES_DIGITS = 9;

export function RevenueScreen() {
  const query = useRevenue();
  const period = query.data?.period;
  return (
    <VenuePage
      example
      hiddenWhenOff
      title={pageTitles.revenue}
      scenarioPage="revenue"
      actions={
        period && (
          <Badge tone="line" className="h-8 max-sm:hidden">
            {period}
          </Badge>
        )
      }
    >
      <QueryBoundary query={query}>
        {(data) => <RevenueBody data={data} />}
      </QueryBoundary>
    </VenuePage>
  );
}

function RevenueBody({ data }: { data: RevenueResponse }) {
  const { run } = useAction();
  const toast = useToast();
  const trial = useSession().data?.account?.trial;
  const [bill, setBill] = useState(data.averageBill);
  const [total, setTotal] = useState(data.totalSales);
  const estimate = estimateRevenue(data, bill, total);
  const labels = copy.metrics;
  const save = () => void run(() => venueData.saveSales(bill, total));

  const newPercent = data.visits
    ? Math.round((100 * data.newVisits) / data.visits)
    : 0;
  const rewardsGiven = data.rewards.reduce((all, row) => all + row.given, 0);
  const rewardsCost = data.rewards.reduce((all, row) => all + row.cost, 0);

  return (
    <>
      <Grid columns={2}>
        <Card className="p-5">
          <TextField
            label={copy.averageBill}
            hint={copy.averageHint}
            unit="₹"
            inputMode="numeric"
            className="text-lg"
            value={bill ?? ""}
            onChange={(event) =>
              setBill(digitsToNumber(event.target.value, BILL_DIGITS))
            }
            onBlur={save}
          />
        </Card>
        <Card className="p-5">
          <TextField
            label={copy.total(data.month)}
            aside={copy.totalAside}
            hint={copy.totalHint}
            unit="₹"
            inputMode="numeric"
            className="text-lg"
            value={total == null ? "" : formatNumber(total)}
            onChange={(event) =>
              setTotal(digitsToNumber(event.target.value, SALES_DIGITS))
            }
            onBlur={save}
          />
        </Card>
      </Grid>

      {!estimate || !bill ? (
        <Banner tone="info" icon="info" title={copy.needBill} />
      ) : (
        <>
          <Grid columns={3} className="gap-3 max-sm:grid-cols-2">
            <MetricCard
              tone="ink"
              className="max-sm:col-span-2"
              label={labels.sales}
              value={formatRupees(estimate.sales)}
              foot={labels.salesFoot(
                formatNumber(data.visits),
                formatRupees(bill),
              )}
            />
            <MetricCard
              label={labels.fresh}
              value={formatRupees(estimate.fromNew)}
              foot={labels.freshFoot(formatNumber(data.newVisits))}
            />
            <MetricCard
              label={labels.repeat}
              value={formatRupees(estimate.fromRepeat)}
              foot={labels.repeatFoot(
                formatNumber(data.visits - data.newVisits),
                100 - newPercent,
              )}
            />
            <MetricCard
              label={labels.cost}
              value={formatRupees(rewardsCost)}
              foot={labels.costFoot(rewardsGiven)}
            />
            <MetricCard
              label={labels.perRupee}
              value={
                estimate.perRewardRupee == null
                  ? copy.none
                  : formatRupees(estimate.perRewardRupee)
              }
              foot={labels.perRupeeFoot}
            />
            <MetricCard
              className="max-sm:col-span-2"
              label={labels.share}
              value={
                estimate.sharePercent == null
                  ? copy.none
                  : `${estimate.sharePercent}%`
              }
              foot={
                total
                  ? labels.shareFoot(formatRupees(total))
                  : labels.shareEmpty
              }
            />
          </Grid>

          <SideGrid>
            <Card className="gap-3.5 p-5">
              <SectionHead title={copy.weekly}>
                <ChartLegend
                  className="text-muted"
                  items={[
                    { label: copy.newLabel, color: chartColors.ink },
                    { label: copy.repeatLabel, color: chartColors.stoneLight },
                  ]}
                />
              </SectionHead>
              <Columns
                label={copy.weekly}
                height={240}
                items={data.weeks.map((week) => ({
                  label: week.label,
                  value: week.visits * bill,
                  lower: week.newVisits * bill,
                  valueLabel: formatRupees(week.visits * bill),
                }))}
              />
            </Card>
            <Card className="gap-3.5 p-5">
              <SectionHead title={copy.valueTitle} />
              <div className="flex flex-col gap-1">
                <span className="text-[13px] text-muted">
                  {copy.perCustomer}
                </span>
                <b className="font-display text-[22px] font-normal tracking-[-.02em]">
                  {estimate.perCustomer == null
                    ? copy.none
                    : formatRupees(estimate.perCustomer)}
                </b>
                <span className="text-xs text-muted">
                  {copy.perCustomerFoot(
                    formatRupees(estimate.sales),
                    formatNumber(data.customers),
                  )}
                </span>
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-[13px] text-muted">{copy.cameFrom}</span>
                <span
                  aria-hidden="true"
                  className="flex h-3 gap-0.5 overflow-hidden rounded-md"
                >
                  <i className="bg-ink" style={{ flexGrow: newPercent }} />
                  <i
                    className="bg-stone-light"
                    style={{ flexGrow: 100 - newPercent }}
                  />
                </span>
                <span className="flex justify-between text-[13px]">
                  <span>{copy.fromNew(newPercent)}</span>
                  <span>{copy.fromRepeat(100 - newPercent)}</span>
                </span>
              </div>
              {trial && (
                <div className="flex flex-col items-start gap-1 rounded-xl bg-block p-3.5">
                  <Overline className="text-xs">{copy.plan}</Overline>
                  <b className="text-[15px]">{copy.trial(trial.endsOnLong)}</b>
                  <span className="text-[13px] text-muted">
                    {copy.trialBody}
                  </span>
                  <SectionLink
                    variant="text"
                    size="sm"
                    className="h-8 px-0 text-[13px]"
                    href={venueRoutes.billing}
                  >
                    {copy.choose}
                  </SectionLink>
                </div>
              )}
            </Card>
          </SideGrid>

          <RewardsTable data={data} bill={bill} />
          <Button
            size="sm"
            icon="download"
            className="self-start text-sm"
            onClick={() => {
              exportRevenueCsv(data, bill);
              toast(content.common.exportDone);
            }}
          >
            {copy.download}
          </Button>
        </>
      )}
    </>
  );
}

function RewardsTable({ data, bill }: { data: RevenueResponse; bill: number }) {
  const c = copy.columns;
  return (
    <Card className="gap-0 p-0">
      <div className="px-4 pt-4 pb-1.5">
        <SectionHead title={copy.rewardsTitle} />
      </div>
      <TableWrap>
        <Table className="text-sm">
          <thead>
            <tr>
              <Th>{c.reward}</Th>
              <Th>{c.given}</Th>
              <Th>{c.cost}</Th>
              <Th>{c.visits}</Th>
              <Th>{c.sales}</Th>
            </tr>
          </thead>
          <tbody>
            {data.rewards.map((row) => (
              <tr key={row.name}>
                <Td className="whitespace-nowrap">
                  <b>{row.name}</b>{" "}
                  <span className="font-mono text-xs text-muted">
                    {copy.points(row.points)}
                  </span>
                </Td>
                <Td className="font-mono">{row.given}</Td>
                <Td className="font-mono">{formatRupees(row.cost)}</Td>
                <Td className="font-mono">{row.averageVisits.toFixed(1)}</Td>
                <Td className="font-mono font-bold">
                  {formatRupees(row.given * row.averageVisits * bill)}
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </TableWrap>
      <p className="m-0 px-4 pt-3 pb-4 text-[13px] text-muted">
        {copy.rewardsNote}
      </p>
    </Card>
  );
}
