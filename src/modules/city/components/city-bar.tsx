"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
  CheckIcon,
  ChevronDownIcon,
  MapPinIcon,
} from "@/shared/components/icons";
import { Button } from "@/shared/components/ui/button";
import { BusyLabel } from "@/shared/components/ui/notch-loader";
import { cn } from "@/shared/lib/cn";
import { useDismiss } from "@/shared/lib/use-dismiss";

import { cityContent as copy, requestCityHref } from "../content";
import { locate } from "../lib/locate";
import { nearestCity } from "../lib/nearest";
import type { LngLat } from "../types";
import { useCity } from "./city-provider";

/** Why the city list is open. */
type Reason = "choose" | keyof typeof copy.notes;

/**
 * "See places near you": find my city by location, or pick it from a list.
 * Once a city is open the same card is the city switcher. The browser's
 * location popup opens only from a tap on "Use my location", because someone
 * who blocks it can't be asked again.
 */
export function CityBar({
  mapId,
  className,
}: {
  /** The map's element, to scroll to when the card isn't next to it. */
  mapId?: string;
  className?: string;
}) {
  const { city, cities, chosen, canLocate, openCity, blockLocation } =
    useCity();
  const [list, setList] = useState<Reason | null>(null);
  const [locating, setLocating] = useState(false);
  /** Goes up with each tap, so a late position can't undo a newer choice. */
  const attempt = useRef(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const chooseRef = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setList(null), []);
  useDismiss(rootRef, list !== null, close);

  useEffect(() => {
    if (!list) return;
    listRef.current?.focus({ preventScroll: true });
    listRef.current?.scrollIntoView({ block: "nearest" });
  }, [list]);

  useEffect(
    () => () => {
      attempt.current += 1;
    },
    [],
  );

  function show(slug: string, at?: LngLat) {
    attempt.current += 1;
    setLocating(false);
    close();
    openCity(slug, at);
    chooseRef.current?.focus({ preventScroll: true });
    if (mapId) document.getElementById(mapId)?.scrollIntoView();
  }

  async function findMyCity() {
    attempt.current += 1;
    const mine = attempt.current;
    close();
    setLocating(true);
    const result = await locate();
    if (mine !== attempt.current) return;
    setLocating(false);
    if (result.status === "found") {
      const nearest = nearestCity(cities, result.at);
      if (nearest) show(nearest.slug, result.at);
      else setList("far");
      return;
    }
    if (result.status === "denied") blockLocation();
    setList(result.status);
  }

  const note = list && list !== "choose" ? copy.notes[list] : null;

  return (
    <div
      ref={rootRef}
      className={cn(
        "relative flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-card p-4",
        list && "z-30",
        className,
      )}
    >
      <p
        role="status"
        className="flex items-center gap-2.5 font-semibold sm:text-lg"
      >
        <MapPinIcon className="size-5 flex-none" />
        {chosen ? copy.opened(city.name) : copy.title}
      </p>
      <div className="flex gap-2 max-sm:w-full">
        {canLocate && (
          <Button
            size="md"
            className="max-sm:flex-1 [&_button]:max-sm:px-2"
            disabled={locating}
            onClick={findMyCity}
          >
            {locating ? <BusyLabel>{copy.locating}</BusyLabel> : copy.locate}
          </Button>
        )}
        <button
          ref={chooseRef}
          type="button"
          aria-haspopup="dialog"
          aria-expanded={list !== null}
          aria-label={chosen ? copy.change(city.name) : undefined}
          onClick={() => setList(list ? null : "choose")}
          className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] border border-foreground/25 px-4 text-[.9375rem] font-semibold transition-colors duration-150 hover:border-foreground max-sm:flex-1 max-sm:px-2"
        >
          {chosen ? city.name : copy.choose}
          <ChevronDownIcon
            className={cn(
              "size-4 flex-none text-muted transition-transform duration-200",
              list && "rotate-180",
            )}
          />
        </button>
      </div>

      {list && (
        <div
          ref={listRef}
          role="dialog"
          aria-label={note?.title ?? copy.list}
          tabIndex={-1}
          onKeyDown={(event) => {
            if (event.key === "Escape") chooseRef.current?.focus();
          }}
          className="absolute top-full right-0 mt-2 w-full animate-pop scroll-my-24 rounded-2xl border border-line bg-background p-2 text-foreground shadow-xl focus:outline-none sm:w-80"
        >
          {note && (
            <div className="flex flex-col items-start gap-1 px-3 pt-2 pb-3">
              <p className="font-semibold">{note.title}</p>
              <p className="text-sm text-muted">{note.body}</p>
              {list === "failed" && (
                <Button size="md" className="mt-2" onClick={findMyCity}>
                  {copy.retry}
                </Button>
              )}
            </div>
          )}
          <ul aria-label={copy.list} className="max-h-72 overflow-y-auto">
            {cities.map((option) => {
              const current = chosen && option.slug === city.slug;
              return (
                <li key={option.slug}>
                  <button
                    type="button"
                    aria-current={current || undefined}
                    onClick={() => show(option.slug)}
                    className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 text-left hover:bg-foreground/5"
                  >
                    {option.name}
                    {current && <CheckIcon className="size-4.5" />}
                  </button>
                </li>
              );
            })}
          </ul>
          <a
            href={requestCityHref}
            className="mt-1 flex min-h-11 items-center border-t border-line px-3 pt-1 text-sm text-muted underline underline-offset-[3px] hover:text-foreground"
          >
            {copy.ask}
          </a>
        </div>
      )}
    </div>
  );
}
