"use client";

import { useState } from "react";

import { venueRoutes } from "@/config/routes";
import { NotchGlyph } from "@/shared/components/brand/notch-glyph";
import { cn } from "@/shared/lib/cn";

import { content, pageTitles } from "../../content";
import { useNotchCard } from "../../hooks/use-venue-data";
import { formatNumber } from "../../lib/format";
import type { NotchCard, NotchCardResponse } from "../../types";
import { VenuePage } from "../shell/venue-page";
import { Button, ButtonLink } from "@/shared/components/dashboard/button";
import { Card, Overline, PanelTitle } from "@/shared/components/dashboard/card";
import {
  CheckboxField,
  SegmentedTabs,
} from "@/shared/components/dashboard/controls";
import { QueryBoundary } from "../ui/query-boundary";
import { EmptyState } from "@/shared/components/dashboard/states";
import { ShareablePanel } from "./shareable-panel";

const copy = content.visits.card;
type CardSize = (typeof copy.sizes)[number]["value"];

export function NotchCardScreen() {
  const query = useNotchCard();
  return (
    <VenuePage
      example
      hiddenWhenOff
      title={pageTitles.notchCard}
      scenarioPage="visits"
      actions={
        <span className="text-sm text-muted max-wide:hidden">
          {copy.schedule}
        </span>
      }
    >
      <QueryBoundary query={query}>
        {(data) =>
          data.ready && data.cards.length > 0 ? (
            <ReadyCard data={data} />
          ) : (
            <EmptyState
              icon="calendar"
              title={copy.notReadyTitle(data.firstCardOn)}
              body={copy.notReadyBody}
            />
          )
        }
      </QueryBoundary>
    </VenuePage>
  );
}

function ReadyCard({ data }: { data: NotchCardResponse }) {
  const [month, setMonth] = useState(data.cards[0].monthLabel);
  const card =
    data.cards.find((item) => item.monthLabel === month) ?? data.cards[0];
  const others = data.cards.filter((item) => item !== card);
  const [size, setSize] = useState<CardSize>("post");
  const [showStanding, setShowStanding] = useState(true);
  const [showRewards, setShowRewards] = useState(true);
  const { standing } = card;

  return (
    <ShareablePanel
      filename={`notchs-${card.monthName.toLowerCase()}-${size}.png`}
      shareTitle={copy.shareTitle(data.venueName, card.monthName)}
      shareBody={copy.caption(data.venueName, card.monthName, card.visits)}
      artNote={copy.sizeNotes[size]}
      art={
        <CardArt
          card={card}
          venueName={data.venueName}
          location={data.location}
          size={size}
          showStanding={showStanding}
          showRewards={showRewards}
        />
      }
      intro={
        <>
          <div className="flex flex-col gap-2">
            <Overline className="text-xs">{copy.ready(card.issuedOn)}</Overline>
            <PanelTitle className="text-[22px] sm:text-[28px]">
              {copy.title(card.monthName)}
            </PanelTitle>
            <p className="m-0 text-muted">{copy.body}</p>
          </div>
          <div>
            <SegmentedTabs
              options={copy.sizes}
              value={size}
              onChange={setSize}
              label={copy.sizeLabel}
            />
          </div>
        </>
      }
      footer={
        <>
          <Card className="gap-0.5 px-5 py-4">
            <h3 className="m-0 text-[15px] font-semibold">{copy.showOnCard}</h3>
            <CheckboxField
              label={copy.showStanding}
              checked={showStanding}
              onChange={setShowStanding}
            />
            <CheckboxField
              label={copy.showRewards}
              checked={showRewards}
              onChange={setShowRewards}
            />
            <span className="text-[13px] text-muted">{copy.alwaysOn}</span>
          </Card>
          <Card className="gap-2 border-0 bg-block p-5">
            <h3 className="m-0 text-[15px] font-semibold">{copy.howTitle}</h3>
            <p className="m-0 text-sm leading-[1.55]">
              {copy.howBody(
                standing.city,
                standing.category,
                standing.rank,
                standing.of,
                standing.topPercent,
              )}
            </p>
          </Card>
          <div className="flex flex-col gap-2">
            {others.length > 0 && (
              <h3 className="m-0 text-[15px] font-semibold">{copy.past}</h3>
            )}
            {others.map((other) => (
              <Card
                key={other.monthLabel}
                className="flex-row items-center gap-3.5 px-4 py-3.5"
              >
                <span
                  aria-hidden="true"
                  className="grid h-13.5 w-11 flex-none place-items-center rounded-lg bg-ink font-display text-[13px] text-volt"
                >
                  {other.monthName.slice(0, 3)}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <b className="text-[15px]">{other.monthLabel}</b>
                  <span className="text-[13px] text-muted">
                    {copy.pastLine(
                      other.visits,
                      other.standing.topPercent,
                      other.standing.rank,
                      other.standing.of,
                    )}
                  </span>
                </span>
                <Button
                  size="sm"
                  className="text-sm"
                  aria-label={copy.openCard(other.monthLabel)}
                  onClick={() => setMonth(other.monthLabel)}
                >
                  {content.common.open}
                </Button>
              </Card>
            ))}
            <span className="text-[13px] text-muted">{data.nextCardNote}</span>
            <ButtonLink
              variant="text"
              size="sm"
              iconRight="arrowR"
              className="self-start text-sm"
              href={venueRoutes.foundingVenue}
            >
              {content.visits.founding.link}
            </ButtonLink>
          </div>
        </>
      }
    />
  );
}

/** The picture itself. What you see is what the PNG has. */
function CardArt({
  card,
  venueName,
  location,
  size,
  showStanding,
  showRewards,
}: {
  card: NotchCard;
  venueName: string;
  location: string;
  size: CardSize;
  showStanding: boolean;
  showRewards: boolean;
}) {
  const { standing } = card;
  const facts = [
    { value: formatNumber(card.customers), label: copy.customers },
    { value: `${card.newPercent}%`, label: copy.firstTimers },
    ...(showRewards
      ? [{ value: formatNumber(card.rewardsGiven), label: copy.rewards }]
      : []),
  ];
  return (
    <div
      className={cn(
        "flex max-w-full flex-col justify-between gap-2 bg-ink p-4.5 text-paper notch notch-lg sm:gap-3 sm:p-6.5",
        // Widths whose heights are whole pixels, or the PNG gets a faint edge.
        size === "post" ? "aspect-4/5 w-80 sm:w-95" : "aspect-9/16 w-72",
      )}
    >
      <div className="mt-2 flex items-start justify-between gap-3 sm:mt-2.5">
        <span className="flex flex-col gap-1.5">
          <Overline className="text-xs text-stone-light">
            {card.monthLabel}
          </Overline>
          <b className="font-display text-[19px] leading-[1.1] font-normal tracking-[-.02em] sm:text-[22px]">
            {venueName}
          </b>
        </span>
        <NotchGlyph className="size-6.5 flex-none text-paper" />
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="font-display text-[68px] leading-[.9] tracking-[-.02em] text-volt sm:text-[92px]">
          {formatNumber(card.visits)}
        </span>
        <span className="text-lg font-semibold">{copy.verified}</span>
      </div>
      <div className="flex flex-wrap gap-x-4.5 gap-y-2">
        {facts.map((fact) => (
          <span key={fact.label} className="flex flex-col">
            <b className="font-display text-lg font-normal tracking-[-.02em] sm:text-xl">
              {fact.value}
            </b>
            <span className="text-xs text-stone-light">{fact.label}</span>
          </span>
        ))}
      </div>
      {showStanding && (
        <div className="flex flex-col gap-2.5 rounded-xl bg-graphite p-3 sm:p-3.5">
          <span className="flex flex-wrap items-baseline gap-x-2.5">
            <b className="font-display text-[22px] font-normal tracking-[-.02em] text-volt sm:text-[26px]">
              {copy.top(standing.topPercent)}
            </b>
            <span className="text-[13px]">
              {copy.rank(
                standing.rank,
                standing.of,
                standing.city,
                standing.category,
              )}
            </span>
          </span>
          <span
            aria-hidden="true"
            className="relative block h-2 rounded bg-paper/15"
          >
            <i
              className="absolute inset-y-0 left-0 rounded bg-volt/35"
              style={{ width: `${100 - standing.topPercent}%` }}
            />
            <i
              className="absolute -top-1 h-4 w-1 rounded-sm bg-volt"
              style={{ left: `${100 - standing.topPercent}%` }}
            />
          </span>
        </div>
      )}
      <div className="flex justify-between gap-2 border-t border-paper/12 pt-3 font-mono text-[11px] text-stone-light">
        <span className="uppercase">{location}</span>
        <span>{copy.site}</span>
      </div>
    </div>
  );
}
