"use client";

import { useState } from "react";

import { content } from "../../content";
import { useDateRange } from "../../hooks/use-date-range";
import { useAnalytics } from "../../hooks/use-venue-data";
import { formatNumber, percentChange, sum } from "../../lib/format";
import { SHOWS_EXAMPLES, VENUE_DATA_MODE } from "../../services/config";
import type { AnalyticsResponse } from "../../types";
import { chartColors } from "../charts/chart-frame";
import { Heatmap } from "../charts/heatmap";
import { LineChart } from "../charts/line-chart";
import { CohortTable } from "../analytics/cohort-table";
import { ExampleTag } from "@/shared/components/dashboard/badges";
import { Card, Grid, SectionHead } from "@/shared/components/dashboard/card";
import { SegmentedTabs } from "@/shared/components/dashboard/controls";
import { MetricCard } from "@/shared/components/dashboard/metric-card";
import { QueryBoundary } from "../ui/query-boundary";
import { Banner, Skeleton } from "@/shared/components/dashboard/states";

const copy = content.analytics;
type Tab = (typeof copy.tabs)[number]["value"];

/**
 * What used to be the Analytics page, at the bottom of Overview: when guests
 * come, how many come back, and how people find the venue.
 */
export function OverviewAnalytics() {
  const query = useAnalytics();
  const [tab, setTab] = useState<Tab>("visits");
  // The API doesn't send these yet: team builds fill them with example data.
  const isExample = VENUE_DATA_MODE === "mock" || SHOWS_EXAMPLES;

  return (
    <section aria-labelledby="overview-analytics" className="contents">
      <div className="flex flex-wrap items-center gap-3">
        <h2
          id="overview-analytics"
          className="m-0 font-display text-xl tracking-[-.02em]"
        >
          {copy.title}
        </h2>
        {isExample && <ExampleTag />}
        <span className="flex-1" />
        <SegmentedTabs
          options={copy.tabs}
          value={tab}
          onChange={setTab}
          label={copy.tabsLabel}
        />
      </div>
      <QueryBoundary query={query} skeleton={<Skeleton className="h-80" />}>
        {(data) => (
          <>
            {tab === "visits" && <VisitTimes data={data} />}
            {tab === "retention" && <Retention data={data} />}
            {tab === "discovery" && <Discovery data={data} />}
          </>
        )}
      </QueryBoundary>
    </section>
  );
}

function VisitTimes({ data }: { data: AnalyticsResponse }) {
  const { activity } = data;
  return (
    <>
      <Grid columns={3}>
        <MetricCard
          label={copy.perDay}
          value={(sum(activity.visits) / activity.visits.length).toFixed(1)}
          foot={copy.average}
        />
        <MetricCard
          label={copy.busiestDay}
          value={data.busiestDay.label}
          foot={copy.avgVisits(data.busiestDay.averageVisits)}
        />
        <MetricCard
          label={copy.busiestHour}
          value={data.busiestHours.label}
          unit={data.busiestHours.unit}
          foot={data.busiestHours.note}
        />
      </Grid>
      <Card>
        <SectionHead title={copy.whenTitle}>
          <span className="text-xs text-muted">{copy.whenNote}</span>
        </SectionHead>
        <Heatmap
          days={data.days}
          hours={data.hours}
          cells={data.heatmap}
          label={copy.whenLabel}
        />
      </Card>
    </>
  );
}

function Retention({ data }: { data: AnalyticsResponse }) {
  const labels = copy.retention;
  return (
    <>
      <Grid columns={3}>
        <MetricCard
          label={labels.seven.label}
          tip={labels.seven.tip}
          value={data.retention.backWithin7Days}
          unit="%"
        />
        <MetricCard
          label={labels.thirty.label}
          tip={labels.thirty.tip}
          value={data.retention.backWithin30Days}
          unit="%"
        />
        <MetricCard
          label={labels.gap.label}
          tip={labels.gap.tip}
          value={data.retention.medianGapDays}
          unit={labels.gap.unit}
        />
      </Grid>
      <Grid columns={2}>
        <CohortTable cohorts={data.cohorts} />
        <Card>
          <SectionHead title={copy.returningWeekly} />
          <LineChart
            unit="%"
            label={copy.returningWeekly}
            labels={data.returningWeekly.map((point) => point.label)}
            series={[
              {
                name: copy.returningSeries,
                data: data.returningWeekly.map((point) => point.value),
                color: chartColors.ink,
              },
            ]}
          />
        </Card>
      </Grid>
    </>
  );
}

function Discovery({ data }: { data: AnalyticsResponse }) {
  const { compare } = useDateRange();
  const { activity, discovery } = data;
  const views = sum(activity.profileViews);
  const labels = copy.discoveryMetrics;
  return (
    <>
      <Grid columns={4}>
        <MetricCard
          label={labels.seen.label}
          tip={labels.seen.tip}
          value={formatNumber(discovery.seen)}
        />
        <MetricCard
          label={labels.views.label}
          tip={labels.views.tip}
          value={formatNumber(views)}
          delta={
            compare ? percentChange(views, activity.profileViewsPrevious) : null
          }
        />
        <MetricCard
          label={labels.directions.label}
          tip={labels.directions.tip}
          value={formatNumber(discovery.directions)}
        />
        <MetricCard
          label={labels.saves.label}
          tip={labels.saves.tip}
          value={formatNumber(discovery.saves)}
        />
      </Grid>
      <Card>
        <SectionHead title={copy.viewsByDay} />
        <LineChart
          height={220}
          label={copy.viewsByDay}
          labels={activity.labels}
          series={[
            {
              name: copy.viewsSeries,
              data: activity.profileViews,
              color: chartColors.ink,
              area: true,
            },
          ]}
        />
      </Card>
      <Banner
        tone="info"
        icon="info"
        title={copy.viewsNotVisitsTitle}
        body={copy.viewsNotVisitsBody}
      />
    </>
  );
}
