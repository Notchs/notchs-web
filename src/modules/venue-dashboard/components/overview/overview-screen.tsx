"use client";

import { venueRoutes } from "@/config/routes";

import { content, pageTitles } from "../../content";
import { useCountdown } from "../../hooks/use-countdown";
import { useCanOpen } from "../../hooks/use-can";
import { useDateRange } from "../../hooks/use-date-range";
import { useSession } from "../../hooks/use-session";
import { useOverview } from "../../hooks/use-venue-data";
import {
  formatNumber,
  formatRupees,
  formatTime,
  percentChange,
  sum,
} from "../../lib/format";
import { signedPoints, visitKind } from "../../lib/visits";
import type { OverviewResponse, VisitRecord } from "../../types";
import { ChartLegend, chartColors } from "../charts/chart-frame";
import { StackedBars } from "../charts/stacked-bars";
import { RangePicker } from "../shell/range-picker";
import { TrialBar, TrialCard } from "../shell/trial-line";
import { VenuePage } from "../shell/venue-page";
import { Badge, ExampleTag } from "@/shared/components/dashboard/badges";
import {
  Card,
  Grid,
  InkCard,
  Overline,
  SectionHead,
  SideGrid,
} from "@/shared/components/dashboard/card";
import { GuardedLink } from "../ui/guarded-link";
import {
  MetricCard,
  type MetricCardProps,
} from "@/shared/components/dashboard/metric-card";
import { QueryBoundary } from "../ui/query-boundary";
import { Banner } from "@/shared/components/dashboard/states";
import { VENUE_DATA_MODE } from "../../services/config";
import { OffBar, OffOverview } from "./off-overview";
import { OverviewAnalytics } from "./overview-analytics";
import { SectionLink } from "../ui/section-link";

const copy = content.overview;
const LATEST_COUNT = 5;

/** The hour in India (0–23) of an ISO moment. */
const istHour = (iso: string) =>
  Number(
    new Date(iso).toLocaleString("en-GB", {
      hour: "2-digit",
      hour12: false,
      timeZone: "Asia/Kolkata",
    }),
  ) % 24;

export function OverviewScreen() {
  const query = useOverview();
  const off = query.data?.off;
  return (
    <VenuePage
      title={pageTitles.overview}
      scenarioPage="overview"
      banner={off ? <OffBar off={off} /> : <TrialBar />}
      actions={
        off ? (
          <Badge tone="ink" className="max-sm:hidden">
            {copy.off.since(off.since)}
          </Badge>
        ) : (
          <RangePicker />
        )
      }
      primary={
        !off && (
          <SectionLink variant="primary" size="sm" href={venueRoutes.verify}>
            {copy.verify}
          </SectionLink>
        )
      }
    >
      <QueryBoundary query={query}>
        {(data) => {
          if (data.off) return <OffOverview off={data.off} />;
          return <OverviewBody data={data} />;
        }}
      </QueryBoundary>
    </VenuePage>
  );
}

function OverviewBody({ data }: { data: OverviewResponse }) {
  const { range } = useDateRange();
  const { data: sessionData } = useSession();
  const session = sessionData?.session;
  const period =
    sessionData?.ranges.find((item) => item.key === range)?.label ?? "";
  const canOpen = useCanOpen();
  const { activity, card, standing } = data;
  const attention = data.attention?.filter(({ kind }) =>
    canOpen(copy.attention[kind].href),
  );
  const visits = sum(activity.visits);
  const fresh = sum(activity.newVisitors);
  const repeat = activity.visits.map(
    (value, index) => value - activity.newVisitors[index],
  );
  const firstTimers = visits ? Math.round((100 * fresh) / visits) : 0;
  const dateLabel = new Date(data.asOf)
    .toLocaleDateString("en-GB", {
      weekday: "short",
      day: "numeric",
      month: "short",
      timeZone: "Asia/Kolkata",
    })
    .replace(",", "");

  const chart = (
    <Card className="gap-4 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <span className="flex flex-col gap-1">
          <h2 className="m-0 text-base font-semibold">
            {copy.chartTitle(period)}
          </h2>
          <span className="text-[13px] text-muted">{copy.chartNote}</span>
        </span>
        <ChartLegend
          className="text-muted"
          items={[
            { label: copy.newLabel, color: chartColors.ink },
            { label: copy.repeatLabel, color: chartColors.stoneLight },
          ]}
        />
      </div>
      <StackedBars
        label={copy.chartLabel}
        height={210}
        labels={activity.labels}
        bottom={activity.newVisitors}
        top={repeat}
        bottomName={copy.newLabel}
        topName={copy.repeatLabel}
      />
      <span className="text-[13px] text-muted">
        {data.busiest && `${copy.busiest(data.busiest)} `}
        {copy.firstTimers(firstTimers)}
      </span>
    </Card>
  );

  const latest = (
    <Card className="gap-1 p-5">
      <SectionHead title={copy.latest}>
        <SectionLink
          variant="text"
          size="sm"
          className="text-sm"
          href={venueRoutes.visits}
        >
          {copy.history}
        </SectionLink>
      </SectionHead>
      <div className="flex flex-col divide-y divide-line">
        {data.recentVisits.slice(0, LATEST_COUNT).map((visit) => (
          <LatestRow key={visit.reference} visit={visit} />
        ))}
      </div>
    </Card>
  );

  return (
    <>
      <TrialCard />
      {!data.counter.online && (
        <Banner
          icon="wifiOff"
          title={copy.counterOffTitle}
          body={copy.counterOffBody(
            data.counter.lastHeartbeat
              ? formatTime(data.counter.lastHeartbeat)
              : content.common.never,
          )}
        >
          <SectionLink variant="dark" href={venueRoutes.counter}>
            {copy.troubleshoot}
          </SectionLink>
        </Banner>
      )}

      <div className="flex flex-col gap-1.5">
        <span className="flex flex-wrap items-center gap-2">
          <Overline className="text-xs">
            {[dateLabel, session?.venueName, session?.area]
              .filter(Boolean)
              .join(" · ")}
          </Overline>
          {VENUE_DATA_MODE === "mock" && <ExampleTag />}
        </span>
        <span className="font-display text-[22px] leading-[1.15] tracking-[-.02em] sm:text-[28px]">
          {session && copy.greeting(session.firstName, istHour(data.asOf))}
        </span>
      </div>

      {data.today && <Today today={data.today} />}

      <Metrics data={data} visits={visits} fresh={fresh} />

      {attention?.length ? (
        <SideGrid>
          {chart}
          <Card className="gap-1 p-5">
            <SectionHead title={copy.attentionTitle} />
            <div className="flex flex-col divide-y divide-line">
              {attention.map((item) => {
                const { tone, href } = copy.attention[item.kind];
                return (
                  <GuardedLink
                    key={item.kind}
                    href={href}
                    className="flex items-center gap-3 py-3 text-sm hover:underline"
                  >
                    <Badge tone={tone}>{item.badge}</Badge>
                    <span className="min-w-0 flex-1">{item.text}</span>
                  </GuardedLink>
                );
              })}
            </div>
          </Card>
        </SideGrid>
      ) : (
        chart
      )}

      {card && standing ? (
        <SideGrid>
          {latest}
          <InkCard className="items-start self-start p-5 pt-7 notch notch-lg">
            <Overline className="text-xs text-stone-light">
              {copy.card.overline(card.month)}
            </Overline>
            <span className="font-display text-[56px] leading-[.9] tracking-[-.02em] text-volt">
              {formatNumber(visits)}
            </span>
            <b className="text-base font-semibold">
              {copy.card.line(
                standing.topPercent,
                standing.city,
                standing.category,
              )}
            </b>
            <span className="text-[13px] text-stone-light">
              {copy.card.body}
            </span>
            <SectionLink variant="volt" size="sm" href={venueRoutes.notchCard}>
              {copy.card.cta}
            </SectionLink>
          </InkCard>
        </SideGrid>
      ) : (
        latest
      )}

      <OverviewAnalytics />
    </>
  );
}

function Metrics({
  data,
  visits,
  fresh,
}: {
  data: OverviewResponse;
  visits: number;
  fresh: number;
}) {
  const { compare, range } = useDateRange();
  const canOpen = useCanOpen();
  const rangeInfo = useSession().data?.ranges.find(
    (item) => item.key === range,
  );
  const { activity, standing, rewards, sales } = data;
  const labels = copy.metrics;
  const previous = sum(activity.previousVisits);
  // A change needs something to compare with: no "0% vs before" in a first week.
  const hadBefore = compare && previous > 0;

  // Rank, rewards and sales appear once the API sends them; never made up.
  const cards: MetricCardProps[] = [
    {
      label: labels.visits,
      value: formatNumber(visits),
      delta: hadBefore ? percentChange(visits, previous) : null,
      foot: hadBefore ? rangeInfo?.comparisonLabel : rangeInfo?.label,
      href: venueRoutes.visits,
    },
    {
      label: labels.customers,
      value: formatNumber(activity.uniqueGuests),
      foot: labels.customersFoot(
        formatNumber(fresh),
        formatNumber(Math.max(0, activity.uniqueGuests - fresh)),
      ),
      href: venueRoutes.visits,
    },
    {
      label: labels.returning,
      value: activity.returningRate,
      unit: "%",
      foot: labels.returningFoot,
      href: venueRoutes.visits,
    },
    // City rank comes only from the API; until then say it plainly.
    standing
      ? {
          label: labels.standing,
          value: labels.top(standing.topPercent),
          foot: labels.standingFoot(
            standing.rank,
            standing.of,
            standing.city,
            standing.category,
          ),
          href: venueRoutes.discover,
        }
      : {
          label: labels.standing,
          value: labels.notRanked,
          unavailable: true,
          foot: labels.notRankedFoot,
          href: venueRoutes.discover,
        },
  ];
  if (rewards) {
    cards.push({
      label: labels.rewards,
      value: formatNumber(rewards.given),
      foot: labels.rewardsFoot(formatNumber(rewards.pointsSpent)),
      href: venueRoutes.rewards,
    });
  }
  if (sales) {
    cards.push({
      label: labels.sales,
      value: formatRupees(visits * sales.averageBill),
      foot: labels.salesFoot(
        formatNumber(visits),
        formatRupees(sales.averageBill),
      ),
      href: venueRoutes.revenue,
      className: "max-sm:col-span-2",
    });
  }

  return (
    <Grid columns={cards.length as 4 | 5 | 6} className="gap-3">
      {cards.map((card) => (
        <MetricCard
          key={card.label}
          {...card}
          href={card.href && canOpen(card.href) ? card.href : undefined}
        />
      ))}
    </Grid>
  );
}

function Today({ today }: { today: NonNullable<OverviewResponse["today"]> }) {
  const labels = copy.today;
  return (
    <section
      aria-label={labels.label}
      className="flex flex-wrap items-center gap-x-4 gap-y-4 rounded-[10px] bg-ink px-4 py-4 text-paper sm:gap-x-6 sm:px-6 sm:py-5"
    >
      <span className="flex flex-col gap-1 sm:min-w-30">
        <Overline className="text-xs text-stone-light">{labels.title}</Overline>
        <span className="font-display text-[32px] leading-tight tracking-[-.02em] text-volt">
          {today.notches}{" "}
          <span className="font-sans text-[15px] font-medium tracking-normal text-paper">
            {labels.notches}
          </span>
        </span>
      </span>
      {[
        { label: labels.rewards, value: today.rewardsGiven },
        { label: labels.fresh, value: today.newCustomers },
      ].map((item) => (
        <span key={item.label} className="flex flex-col gap-1">
          <span className="text-[13px] text-stone-light">{item.label}</span>
          <b className="text-xl">{item.value}</b>
        </span>
      ))}
      {today.waiting ? (
        <WaitingCode waiting={today.waiting} />
      ) : (
        <NoCodeWaiting />
      )}
    </section>
  );
}

const waitingStyles =
  "flex min-w-65 flex-1 items-center gap-3.5 rounded-xl bg-graphite px-3.5 py-3";

function WaitingCode({
  waiting,
}: {
  waiting: NonNullable<NonNullable<OverviewResponse["today"]>["waiting"]>;
}) {
  const { seconds, label } = useCountdown(waiting.expiresAt);
  if (seconds === 0) return <NoCodeWaiting />;
  return (
    <div className={waitingStyles}>
      <span className="size-2.5 flex-none rounded-full bg-volt" />
      <span className="flex min-w-0 flex-1 flex-col">
        <b className="text-sm">{copy.today.waiting}</b>
        <span className="text-[13px] text-stone-light tabular-nums">
          {copy.today.waitingNote(waiting.guestId, waiting.item, label)}
        </span>
      </span>
      <SectionLink variant="volt" size="sm" href={venueRoutes.verify}>
        {copy.today.verify}
      </SectionLink>
    </div>
  );
}

function NoCodeWaiting() {
  return (
    <div className={waitingStyles}>
      <span className="size-2.5 flex-none rounded-full bg-stone" />
      <span className="flex min-w-0 flex-1 flex-col">
        <b className="text-sm">{copy.today.noneWaiting}</b>
        <span className="text-[13px] text-stone-light">
          {copy.today.noneWaitingNote}
        </span>
      </span>
    </div>
  );
}

function LatestRow({ visit }: { visit: VisitRecord }) {
  const counted = visitKind(visit) !== "Not counted";
  const line = [
    visit.visitNumber != null && copy.visitNumber(visit.visitNumber),
    visit.detail,
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <div className="flex items-center gap-3 py-3 text-sm">
      <span className="w-11 flex-none font-mono text-[13px] text-muted">
        {formatTime(visit.receivedAt)}
      </span>
      <span className="flex min-w-0 flex-1 gap-x-3 max-sm:flex-col">
        <b className="w-16 flex-none font-mono font-normal">{visit.guestId}</b>
        <span className="min-w-0 flex-1 text-muted max-sm:text-[13px]">
          {line}
        </span>
      </span>
      <span
        className={`flex-none font-mono text-[13px] ${counted ? "" : "text-unnotched"}`}
      >
        {!counted
          ? copy.blocked
          : visit.points != null && copy.points(signedPoints(visit.points))}
      </span>
    </div>
  );
}
