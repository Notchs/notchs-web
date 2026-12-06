import { NotchGlyph } from "@/shared/components/brand/notch-glyph";

import { heroBoardContent, heroContent } from "../content";

/** Small line icons for the example cards (stroke 2, like the rest of the UI). */
const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

function PeopleIcon({ className }: { className?: string }) {
  return (
    <svg {...iconProps} className={className}>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5" />
      <path d="M16 4.8a3.2 3.2 0 0 1 0 6.4M18 14.8c2 .6 3.2 2.3 3.5 5.2" />
    </svg>
  );
}

function ReturnIcon({ className }: { className?: string }) {
  return (
    <svg {...iconProps} className={className}>
      <path d="M20 12a8 8 0 1 1-2.35-5.65" />
      <path d="M20 4v4.5h-4.5" />
    </svg>
  );
}

function PaperPlaneIcon({ className }: { className?: string }) {
  return (
    <svg {...iconProps} strokeWidth={1.5} className={className}>
      <path d="M22 3 2 10.5l7.5 3L22 3Zm0 0-12.5 10.5V20l3.2-4.2L17 19l5-16Z" />
    </svg>
  );
}

const card =
  "absolute flex flex-col gap-[1.6cqw] rounded-[4cqw] border border-line bg-card p-[4cqw]";
const cardLabel = "text-[clamp(11px,3cqw,15px)] font-semibold leading-tight";
const cardNumber =
  "font-display text-[clamp(20px,7.4cqw,40px)] leading-none font-extrabold tracking-[-.03em] tabular-nums";
const cardChange =
  "text-[clamp(10px,2.6cqw,13px)] font-semibold leading-none text-muted";
const exampleTag =
  "ml-auto text-[clamp(10px,2.4cqw,12px)] font-semibold text-muted";

/**
 * Two example stat cards (labelled "Example"), the N mark and a dashed path
 * to a paper plane. Flat: borders, no shadows. The N, bars and plane are Volt
 * in dark theme and Ink in light, where Volt never sits on Paper or White.
 * Decorative only.
 */
function HeroBoard() {
  const { visits, returning, example } = heroBoardContent;

  return (
    <div
      aria-hidden="true"
      className="@container relative mx-auto aspect-[520/440] w-full max-w-[520px]"
    >
      {/* Dashed trail: from the N, past the cards, to the paper plane. */}
      <svg
        viewBox="0 0 520 440"
        fill="none"
        className="absolute inset-0 size-full text-foreground/45"
      >
        <path
          d="M447 94 C 500 130, 470 170, 482 210 S 500 300, 440 330 S 360 360, 330 380"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeDasharray="5 7"
          strokeLinecap="round"
        />
        <path
          d="M250 410 C 210 412, 180 400, 150 390"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeDasharray="5 7"
          strokeLinecap="round"
        />
      </svg>

      {/* The N, with three strokes fanning out from its top-right corner. */}
      <div className="absolute top-[6%] right-[8%] w-[12%]">
        <NotchGlyph className="w-full text-volt in-light:text-foreground" />
        {/* The fan's centre (2, 22) sits on the N's top-right corner; the
            strokes run at 80°, 45° and 10°, the same length and gap. */}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          className="absolute top-[-64%] left-[94%] w-[70%] text-volt in-light:text-foreground"
        >
          <path d="M3.04 16.09 4.6 7.23M6.24 17.76l6.36-6.36M7.91 20.96l8.86-1.56" />
        </svg>
      </div>

      {/* Real visits. */}
      <div className={`${card} top-[10%] left-0 w-[64%] -rotate-2`}>
        <div className="flex items-center gap-[2cqw]">
          <PeopleIcon className="size-[5.4cqw] min-w-4" />
          <span className={cardLabel}>{visits.label}</span>
          <span className={exampleTag}>{example}</span>
        </div>
        <div className="flex items-end justify-between gap-[3cqw]">
          <div className="flex flex-col gap-[1.6cqw]">
            <span className={cardNumber}>{visits.value}</span>
            <span className={cardChange}>▲ {visits.change}</span>
          </div>
          <div className="flex h-[10cqw] items-end gap-[1.2cqw]">
            {[35, 55, 75, 100].map((height) => (
              <span
                key={height}
                style={{ height: `${height}%` }}
                className="w-[2.2cqw] rounded-full bg-volt in-light:bg-foreground"
              />
            ))}
          </div>
        </div>
      </div>

      {/* Returning visitors. */}
      <div className={`${card} top-[48%] left-[20%] w-[66%] rotate-1`}>
        <div className="flex items-center gap-[2cqw]">
          <span className={cardLabel}>{returning.label}</span>
          <span className={exampleTag}>{example}</span>
        </div>
        <div className="flex items-center gap-[3cqw]">
          <ReturnIcon className="size-[6.4cqw] min-w-5" />
          <span className={cardNumber}>{returning.value}</span>
          <span className={`${cardChange} ml-auto`}>▲ {returning.change}</span>
        </div>
      </div>

      <PaperPlaneIcon className="absolute bottom-[1%] left-[48%] w-[11%] -rotate-12 text-volt in-light:text-foreground" />
    </div>
  );
}

/**
 * /about hero: follows the theme (Paper in light, Ink in dark), the headline
 * with its one Volt highlight, and the example board.
 */
export function AboutHero() {
  return (
    <section className="mx-auto max-w-[1440px] px-gutter pt-10 pb-12 sm:pt-14 sm:pb-20 lg:pt-20 lg:pb-24">
      <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-16">
        <div>
          <p className="mb-6 flex items-center gap-3.5 text-xs font-semibold tracking-[.14em] text-muted uppercase after:h-px after:w-24 after:bg-current">
            {heroContent.kicker}
          </p>
          <h1 className="font-display text-[clamp(2.5rem,1.2rem+4.6vw,5.25rem)] leading-[1.12] font-extrabold tracking-[-.02em] text-balance">
            {heroContent.title.before}
            {/* Light theme: Volt on an Ink block, never on Paper (DESIGN.md §3). Dark theme: plain, like the rest of the heading. */}
            <span className="box-decoration-clone in-light:rounded-[.18em] in-light:bg-panel in-light:px-[.12em] in-light:text-volt">
              {heroContent.title.highlight}
            </span>
          </h1>
          <p className="mt-8 max-w-[36rem] text-[1.0625rem] leading-relaxed text-muted sm:text-xl">
            {heroContent.description}
          </p>
        </div>
        <HeroBoard />
      </div>
    </section>
  );
}
