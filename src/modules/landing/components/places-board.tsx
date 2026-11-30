"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, FocusEvent } from "react";
import Image from "next/image";

import { VerifiedIcon } from "@/shared/components/brand/verified-icon";

import {
  heroBoardContent,
  heroContent,
  heroStats,
  sampleProof,
  venueByKind,
} from "../content";

/** How long each venue stays on the board. */
const SLIDE_MS = 3000;

/** A new visit lands halfway through each slide, like a live feed. */
const TICK_MS = 1500;

/** How long the numbers take to run to the next venue's values. */
const TWEEN_MS = 650;

/** Photo cross-fade. */
const FADE_MS = 700;

/*
 * Board layout, in units of a 600 × 540 stage. The photo sits in the middle and
 * every card cuts its own space out of it, GAP units wide, with rounded inner
 * and outer corners, so the cards look set into the photo, not laid on it.
 */
const STAGE = { w: 600, h: 540 };
const GAP = 12;
const RADIUS = 22;

type Box = { x: number; y: number; w: number; h: number };

const photoBox: Box = { x: 64, y: 0, w: 484, h: 540 };

const cardBox = {
  visits: { x: 0, y: 30, w: 196, h: 168 },
  rating: { x: 470, y: 150, w: 130, h: 118 },
  venue: { x: 290, y: 400, w: 258, h: 140 },
} satisfies Record<string, Box>;

type Point = readonly [number, number];

/** The photo's outline, clockwise from its top-left corner. The visits card sits on top of that corner; the other cards cut their space out. */
function photoOutline(): Point[] {
  const left = photoBox.x;
  const right = photoBox.x + photoBox.w;
  const bottom = photoBox.y + photoBox.h;
  const { rating, venue } = cardBox;
  const ratingLeft = rating.x - GAP;
  const venueLeft = venue.x - GAP;

  return [
    [left, 0],
    [right, 0],
    [right, rating.y - GAP],
    [ratingLeft, rating.y - GAP],
    [ratingLeft, rating.y + rating.h + GAP],
    [right, rating.y + rating.h + GAP],
    [right, venue.y - GAP],
    [venueLeft, venue.y - GAP],
    [venueLeft, bottom],
    [left, bottom],
  ];
}

/**
 * An SVG path through square corners, each rounded with radius r. Outer
 * corners curve one way and the cut-outs' inner corners the other.
 */
function roundedPath(points: readonly Point[], r: number) {
  const n = points.length;
  const parts = points.map(([x, y], i) => {
    const [px, py] = points[(i + n - 1) % n];
    const [nx, ny] = points[(i + 1) % n];
    const inX = Math.sign(x - px);
    const inY = Math.sign(y - py);
    const outX = Math.sign(nx - x);
    const outY = Math.sign(ny - y);
    const sweep = inX * outY - inY * outX > 0 ? 1 : 0;
    return `${i ? "L" : "M"}${x - inX * r} ${y - inY * r}A${r} ${r} 0 0 ${sweep} ${x + outX * r} ${y + outY * r}`;
  });
  return `${parts.join("")}Z`;
}

const maskSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${photoBox.x} ${photoBox.y} ${photoBox.w} ${photoBox.h}" preserveAspectRatio="none"><path d="${roundedPath(photoOutline(), RADIUS)}"/></svg>`;
const maskImage = `url("data:image/svg+xml,${encodeURIComponent(maskSvg)}")`;

const percent = (value: number) => `${(value * 100).toFixed(3)}%`;

/** Places a box on the stage, in percent so the board scales as one picture. */
const place = ({ x, y, w, h }: Box): CSSProperties => ({
  left: percent(x / STAGE.w),
  top: percent(y / STAGE.h),
  width: percent(w / STAGE.w),
  height: percent(h / STAGE.h),
});

const photoStyle: CSSProperties = {
  ...place(photoBox),
  maskImage,
  WebkitMaskImage: maskImage,
  maskSize: "100% 100%",
  WebkitMaskSize: "100% 100%",
  maskRepeat: "no-repeat",
  WebkitMaskRepeat: "no-repeat",
};

const slides = heroStats.map((stats) => ({
  stats,
  venue: venueByKind(stats.kind),
}));

const wholeNumber = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

/**
 * Runs from the values on screen to the target ones, like a ticker. Reduced
 * motion jumps straight there.
 */
function useTween(target: readonly number[]) {
  const [values, setValues] = useState<readonly number[]>(target);
  const shown = useRef<readonly number[]>(target);
  const key = target.join(",");

  useEffect(() => {
    const end = key.split(",").map(Number);
    const start = shown.current;
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches
      ? 0
      : TWEEN_MS;
    const startTime = performance.now();
    let frame = 0;

    const step = (now: number) => {
      const t = duration ? Math.min(1, (now - startTime) / duration) : 1;
      const eased = 1 - (1 - t) ** 3;
      const next = end.map(
        (value, i) =>
          (start[i] ?? value) + (value - (start[i] ?? value)) * eased,
      );
      shown.current = next;
      setValues(next);
      if (t < 1) frame = requestAnimationFrame(step);
    };

    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [key]);

  return values;
}

/** Up or down on last month, share-ticker style. */
function Change({
  value,
  digits,
  unit,
  onInk = false,
}: {
  value: number;
  digits: number;
  unit: string;
  onInk?: boolean;
}) {
  const rounded = Number(value.toFixed(digits));
  const direction = rounded > 0 ? "up" : rounded < 0 ? "down" : "flat";
  const arrow = { up: "▲", down: "▼", flat: "■" }[direction];
  const tone = onInk
    ? direction === "up"
      ? "bg-volt/15 text-volt"
      : "bg-white/10 text-paper/80"
    : direction === "up"
      ? "bg-ink text-volt"
      : "bg-ink/10 text-ink";

  return (
    <span
      className={`inline-flex items-center gap-[.6em] rounded-full px-[.7em] py-[.25em] font-mono text-[clamp(10px,2.1cqw,13px)] leading-none font-semibold whitespace-nowrap tabular-nums ${tone}`}
    >
      <span aria-hidden="true" className="text-[.75em]">
        {arrow}
      </span>
      <span className="sr-only">{direction}</span>
      {Math.abs(rounded).toFixed(digits)}
      {unit}
    </span>
  );
}

/** Weekly visits as a small line, rescaled to fill the space it gets. */
function Sparkline({ points }: { points: readonly number[] }) {
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = max - min || 1;
  const coords = points.map(
    (value, i) =>
      [
        (i / (points.length - 1)) * 100,
        36 - ((value - min) / span) * 32,
      ] as const,
  );
  const line = coords
    .map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`)
    .join("");

  return (
    <svg
      viewBox="0 0 100 40"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="block size-full overflow-visible"
    >
      <path d={`${line}L100 40L0 40Z`} className="fill-volt/15" />
      <path
        d={line}
        fill="none"
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        className="stroke-volt"
      />
    </svg>
  );
}

const cardShadow = "shadow-[0_18px_40px_-20px_rgb(15_15_20/.55)]";
const labelText = "text-[clamp(10px,2.2cqw,14px)] leading-tight font-semibold";
const bigNumber =
  "font-display leading-none font-extrabold tracking-[-.03em] tabular-nums";

/**
 * The places board: a venue photo with three stat cards on it. Every 3
 * seconds the next venue's photo fades in and the numbers run to its values;
 * halfway through, one more visit lands. All numbers are examples and the
 * board says so. Pauses on hover and focus; reduced motion stops the autoplay.
 */
export function PlacesBoard() {
  const [slide, setSlide] = useState({ index: 0, previous: -1 });
  const [bump, setBump] = useState(0);
  const [paused, setPaused] = useState(false);
  const { index, previous } = slide;
  const count = slides.length;
  const following = (index + 1) % count;
  const { stats, venue } = slides[index];

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tick = setTimeout(() => setBump(1), TICK_MS);
    const next = setTimeout(() => {
      setSlide({ index: (index + 1) % count, previous: index });
      setBump(0);
    }, SLIDE_MS);
    return () => {
      clearTimeout(tick);
      clearTimeout(next);
    };
  }, [paused, index, count]);

  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
  };

  const [visits, visitsChange, rating, ratingChange, ...trend] = useTween([
    stats.visits + bump,
    stats.visitsChange,
    stats.rating,
    stats.ratingChange,
    ...stats.trend,
  ]);

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={heroBoardContent.label}
      tabIndex={0}
      className="mx-auto w-full max-w-160 rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-volt"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={onBlur}
    >
      <div className="@container relative aspect-[600/540] w-full">
        {/* The photo, with every card's space cut out of it. */}
        <div
          style={photoStyle}
          className="absolute overflow-hidden bg-graphite"
        >
          {slides.map(({ venue: { kind, image } }, i) => {
            const active = i === index;
            if (!active && i !== previous && i !== following) return null;
            const state = active
              ? "z-10 opacity-100 scale-100"
              : i === previous
                ? "opacity-100 scale-100"
                : "opacity-0 scale-[1.04]";
            return (
              <Image
                key={kind}
                src={image.src}
                alt={active ? image.alt : ""}
                aria-hidden={!active}
                fill
                sizes="(min-width: 1024px) 560px, 82vw"
                placeholder="blur"
                style={{
                  transitionDuration: `${FADE_MS}ms, ${SLIDE_MS + FADE_MS}ms`,
                }}
                className={`object-cover transition-[opacity,scale] ease-notch motion-reduce:transition-none ${state}`}
              />
            );
          })}
        </div>

        {/* Visits this month: the headline number, with its 12-week line. */}
        <div
          style={place(cardBox.visits)}
          className={`absolute flex flex-col rounded-[3.4cqw] border border-white/10 bg-ink p-[3cqw] text-paper ${cardShadow}`}
        >
          <p className={`${labelText} text-paper/70`}>
            {heroBoardContent.visits}
          </p>
          <p className={`${bigNumber} mt-[1cqw] text-[6.2cqw] text-volt`}>
            {wholeNumber.format(visits)}
          </p>
          <p className="mt-[1.2cqw]">
            <Change value={visitsChange} digits={1} unit="%" onInk />
          </p>
          <div className="mt-[1.2cqw] min-h-0 flex-1">
            <Sparkline points={trend} />
          </div>
        </div>

        {/* Rating. */}
        <div
          style={place(cardBox.rating)}
          className={`absolute flex flex-col justify-between rounded-[3.4cqw] bg-stone p-[2.6cqw] text-ink ${cardShadow}`}
        >
          <p className={`${labelText}`}>{heroBoardContent.rating}</p>
          <p className="flex items-baseline gap-[.6cqw]">
            <span className={`${bigNumber} text-[5.6cqw]`}>
              {rating.toFixed(1)}
            </span>
            <span className="text-[clamp(10px,2cqw,13px)] font-semibold">
              / 5
            </span>
          </p>
          <p>
            <Change value={ratingChange} digits={1} unit="" />
          </p>
        </div>

        {/* The venue and its latest Notch. */}
        <div
          style={place(cardBox.venue)}
          className={`absolute flex flex-col justify-between rounded-[3.4cqw] bg-paper p-[2.8cqw] text-ink ${cardShadow}`}
        >
          <div className="flex items-center justify-between gap-[1cqw]">
            <p className="inline-flex items-center gap-[.5em] rounded-full bg-ink px-[.8em] py-[.35em] font-display text-[clamp(11px,2.3cqw,15px)] leading-none font-extrabold tracking-[-.02em] text-volt">
              <VerifiedIcon className="size-[1em]" />
              {sampleProof.title}
            </p>
            <span className="text-[clamp(10px,2cqw,13px)] font-semibold text-ink/70">
              {heroContent.sampleNote}
            </span>
          </div>
          <p className="truncate font-display text-[clamp(13px,3.6cqw,22px)] leading-tight font-extrabold tracking-[-.02em]">
            {venue.example}
          </p>
          <p className="font-mono text-[clamp(10px,2.1cqw,13px)] leading-tight text-ink/70">
            {heroBoardContent.lastNotch} ·{" "}
            <span
              key={`${index}-${bump}`}
              className="inline-block animate-pop font-semibold text-ink motion-reduce:animate-none"
            >
              #{String(stats.notch + bump).padStart(4, "0")}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
