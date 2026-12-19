"use client";

import { useState } from "react";

import { cn } from "@/shared/lib/cn";

import { content } from "../../content";
import { useAction } from "../../hooks/use-action";
import { useSession } from "../../hooks/use-session";
import { formatNumber, formatRupees } from "../../lib/format";
import { venueData } from "../../services/venue-data.service";
import type { PlanChoice, PlanOffer, VenueSoFar } from "../../types";
import { Badge } from "@/shared/components/dashboard/badges";
import { Button } from "@/shared/components/dashboard/button";
import {
  Card,
  Grid,
  InkCard,
  Overline,
  PanelTitle,
} from "@/shared/components/dashboard/card";
import { MetricCard } from "@/shared/components/dashboard/metric-card";
import { StopModal } from "./stop-modal";

const copy = content.billing;
type Plan = Exclude<PlanChoice, "stop">;
const PLANS = Object.keys(copy.plans) as Plan[];

/** What happens after the free trial, or how to come back once Notchs is off. */
export function PlanOfferScreen({
  offer,
  onChanged,
}: {
  offer: PlanOffer;
  onChanged: () => void;
}) {
  const { run, isBusy } = useAction();
  const isOff = useSession().data?.account?.active === false;
  const [stopping, setStopping] = useState(false);
  const { trial, chosen } = offer;

  const choose = async (plan: PlanChoice) => {
    if (await run(() => venueData.choosePlan(plan))) onChanged();
  };

  const prices: Record<Plan, string> = {
    pro: offer.proPriceLabel,
    perCustomer: offer.perCustomerPriceLabel,
    pause: copy.pausePrice,
  };

  return (
    <>
      {isOff ? (
        <InkCard className="p-5.5">
          <Overline className="text-xs text-stone-light">
            {copy.trial.offOverline}
          </Overline>
          <span className="font-display text-[26px] leading-tight tracking-[-.02em]">
            {copy.trial.offTitle}
          </span>
          <span className="text-sm text-stone-light">{copy.trial.offBody}</span>
        </InkCard>
      ) : (
        <InkCard className="gap-3.5 p-5.5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <span className="flex flex-col gap-1">
              <Overline className="text-xs text-stone-light">
                {copy.trial.overline}
              </Overline>
              <span className="font-display text-[26px] leading-tight tracking-[-.02em]">
                {copy.trial.left(trial.daysLeft)}
              </span>
            </span>
            <span className="text-sm text-stone-light">
              {copy.trial.dates(trial.startedOn, trial.endsOnLong)}
            </span>
          </div>
          <div
            role="img"
            aria-label={copy.trial.used(trial.percentUsed)}
            className="h-2 overflow-hidden rounded bg-paper/15"
          >
            <i
              className="block h-full bg-volt"
              style={{ width: `${trial.percentUsed}%` }}
            />
          </div>
          <span className="text-sm text-stone-light">
            {copy.trial.body(trial.endsOn)}
          </span>
        </InkCard>
      )}

      <SoFar soFar={offer.soFar} since={trial.startedOn} />

      <div className="grid grid-cols-1 gap-4 wide:grid-cols-3">
        {PLANS.map((key) => {
          const plan = copy.plans[key];
          const isChosen = chosen === key;
          const isMain = key === "pro";
          return (
            <Card
              key={key}
              role="article"
              className={cn(
                "items-start p-5",
                isMain && "border-ink shadow-[inset_0_0_0_1px_var(--ink)]",
              )}
            >
              <span className="flex w-full flex-wrap items-center justify-between gap-2">
                <h2 className="m-0 font-display text-[19px] font-normal tracking-[-.02em]">
                  {plan.name}
                </h2>
                {plan.badge && <Badge tone="volt">{plan.badge}</Badge>}
              </span>
              <span className="flex flex-col gap-0.5">
                <b className="font-display text-xl font-normal tracking-[-.02em]">
                  {prices[key]}
                </b>
                <span className="text-[13px] text-muted">
                  {plan.terms(trial.endsOn)}
                </span>
              </span>
              <ul className="m-0 list-disc pl-4.5 text-sm leading-[1.6]">
                {plan.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
              <Button
                variant={isMain ? "primary" : "ghost"}
                aria-pressed={isChosen}
                disabled={isBusy}
                className="mt-auto max-sm:w-full"
                onClick={() => choose(key)}
              >
                {isChosen ? copy.chosen : plan.choose}
              </Button>
            </Card>
          );
        })}
      </div>

      {chosen && (
        <p
          role="status"
          className="m-0 rounded-xl bg-volt px-4 py-3.5 text-sm font-semibold"
        >
          {chosen === "stop"
            ? copy.stop.chosen(trial.endsOn)
            : copy.plans[chosen].chosen(trial.endsOn)}
        </p>
      )}

      {!isOff && chosen !== "stop" && (
        <Card className="flex-row flex-wrap items-center gap-3.5 p-5">
          <span className="flex min-w-60 flex-1 flex-col gap-0.5">
            <h2 className="m-0 text-base font-semibold">{copy.stop.title}</h2>
            <span className="text-sm text-muted">{copy.stop.body}</span>
          </span>
          <Button
            variant="danger"
            className="max-sm:w-full"
            onClick={() => setStopping(true)}
          >
            {copy.stop.cta}
          </Button>
        </Card>
      )}

      <Card className="gap-1.5 border-0 bg-block px-5 py-4.5">
        <h2 className="m-0 text-[15px] font-semibold">{copy.promisesTitle}</h2>
        <ul className="m-0 list-disc pl-4.5 text-sm leading-[1.6]">
          {copy.promises(trial.endsOn).map((promise) => (
            <li key={promise}>{promise}</li>
          ))}
        </ul>
      </Card>

      {stopping && (
        <StopModal
          offer={offer}
          busy={isBusy}
          onClose={() => setStopping(false)}
          onChoose={async (plan) => {
            await choose(plan);
            setStopping(false);
          }}
        />
      )}
    </>
  );
}

function SoFar({ soFar, since }: { soFar: VenueSoFar; since: string }) {
  const labels = copy.soFar;
  const { standing } = soFar;
  const cards = [
    {
      label: labels.visits,
      value: formatNumber(soFar.visits),
      foot: soFar.visitsByMonth,
    },
    {
      label: labels.customers,
      value: formatNumber(soFar.customers),
      foot: labels.customersFoot(soFar.cameBack),
    },
    {
      label: labels.sales,
      value: formatRupees(soFar.sales),
      foot: labels.salesFoot(
        formatNumber(soFar.visits),
        formatRupees(soFar.averageBill),
      ),
    },
    {
      label: labels.holding,
      value: formatNumber(soFar.guestsWithPoints),
      foot: labels.holdingFoot(formatNumber(soFar.pointsHeld)),
    },
    {
      label: labels.standing,
      value: labels.top(standing.topPercent),
      foot: labels.standingFoot(
        standing.rank,
        standing.of,
        standing.category,
        soFar.previousRank,
      ),
    },
    {
      label: labels.paid,
      value: formatRupees(soFar.paid),
      foot: labels.paidFoot(formatRupees(soFar.rewardsCost)),
    },
  ];
  return (
    <Card className="gap-3.5 p-4 sm:p-5">
      <div className="flex flex-col gap-1.5">
        <Overline className="text-xs">{labels.overline(since)}</Overline>
        <PanelTitle className="text-xl sm:text-2xl">{labels.title}</PanelTitle>
      </div>
      <Grid columns={3} className="gap-3 max-sm:grid-cols-2">
        {cards.map((card) => (
          <MetricCard key={card.label} tone="soft" {...card} />
        ))}
      </Grid>
    </Card>
  );
}
