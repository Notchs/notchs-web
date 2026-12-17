import type { ComponentProps } from "react";
import Image, { type StaticImageData } from "next/image";

import { TrophyIcon } from "@/shared/components/icons";
import { cn } from "@/shared/lib/cn";

import { StaggerReveal } from "./stagger-reveal";

type BentoIcon = "cafe" | "court" | "snooker";

type BentoPhoto = {
  label: string;
  icon: BentoIcon;
  image: { src: StaticImageData; alt: string };
};

function CafeIcon(props: ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M6 3v7a2 2 0 0 0 2 2v9M10 3v7a2 2 0 0 1-2 2M8 3v6M17 21V3c-2 1.5-3 4-3 7s1 4 3 4" />
    </svg>
  );
}

function SnookerIcon(props: ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M12 3 2.5 20h19z" />
      <circle cx="12" cy="11" r="1.6" fill="currentColor" stroke="none" />
      <circle cx="9.4" cy="15.6" r="1.6" fill="currentColor" stroke="none" />
      <circle cx="14.6" cy="15.6" r="1.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

const icons = { cafe: CafeIcon, court: TrophyIcon, snooker: SnookerIcon };

/**
 * Where each photo card sits in the collage, how far it tilts, and where its
 * tag pins on. Later cards overlap earlier ones. `deck` is where it starts
 * before the collage spreads: stacked near the middle, like a deck of cards.
 */
const layouts = [
  {
    card: "left-[5%] top-[6%] h-[46%] w-[54%] -rotate-6",
    tag: "-left-5 -top-5 -rotate-6",
    deck: "group-data-[reveal=hidden]/reveal:translate-x-[33%] group-data-[reveal=hidden]/reveal:translate-y-[46%] group-data-[reveal=hidden]/reveal:rotate-3",
    sizes: "(min-width: 1024px) 300px, 50vw",
  },
  {
    card: "right-[3%] top-[24%] h-[40%] w-[50%] rotate-3",
    tag: "-right-3 -top-5 rotate-3",
    deck: "group-data-[reveal=hidden]/reveal:-translate-x-[44%] group-data-[reveal=hidden]/reveal:translate-y-[15%] group-data-[reveal=hidden]/reveal:-rotate-6",
    sizes: "(min-width: 1024px) 280px, 48vw",
  },
  {
    card: "bottom-[5%] left-[8%] h-[42%] w-[82%] rotate-2",
    tag: "-left-2 -top-5 -rotate-3",
    deck: "group-data-[reveal=hidden]/reveal:translate-x-[1%] group-data-[reveal=hidden]/reveal:-translate-y-[57%] group-data-[reveal=hidden]/reveal:-rotate-2",
    sizes: "(min-width: 1024px) 460px, 80vw",
  },
] as const;

/**
 * A playful collage of venue photos, one per kind of place: tilted
 * white-framed cards with a Volt tag each, plus a few hand-drawn marks.
 * When the collage scrolls into view the cards spread out from a stacked
 * deck, one after another. Each photo also eases out of a slight zoom as it
 * scrolls through the screen (CSS only) and lifts a little on hover. Without
 * JavaScript or with reduced motion the cards simply sit spread out.
 */
export function VenueBento({
  photos,
  label,
}: {
  photos: readonly BentoPhoto[];
  label: string;
}) {
  return (
    <div className="relative h-full min-h-[26rem] sm:aspect-16/11 sm:min-h-0 lg:aspect-auto lg:min-h-[34rem]">
      <Doodles />
      <StaggerReveal className="absolute inset-0 m-4 sm:m-8 lg:m-10">
        <ul aria-label={label} className="relative size-full">
          {photos.slice(0, layouts.length).map((photo, index) => {
            const layout = layouts[index];
            const Icon = icons[photo.icon];
            return (
              <li
                key={photo.label}
                className={cn(
                  "group absolute transition-transform duration-500 ease-(--ease-notch) hover:-translate-y-1.5 motion-reduce:transition-none",
                  layout.card,
                )}
              >
                {/* Spreads out of the deck; the li keeps the hover lift. */}
                <div
                  style={{ transitionDelay: `${index * 140}ms` }}
                  className={cn(
                    "relative size-full transition-[translate,rotate,scale] duration-900 ease-(--ease-notch) group-data-[reveal=hidden]/reveal:scale-90 group-data-[reveal=hidden]/reveal:transition-none motion-reduce:transition-none",
                    layout.deck,
                  )}
                >
                  <div className="relative size-full overflow-hidden rounded-2xl border-[5px] border-white bg-graphite shadow-[0_24px_48px_-12px_rgba(0,0,0,.6)]">
                    <div className="absolute inset-0 scroll-zoom">
                      <Image
                        src={photo.image.src}
                        alt={photo.image.alt}
                        fill
                        sizes={layout.sizes}
                        placeholder="blur"
                        className="object-cover transition-transform duration-700 ease-(--ease-notch) group-hover:scale-105 motion-reduce:transition-none"
                      />
                    </div>
                  </div>
                  <span
                    className={cn(
                      "absolute inline-flex items-center gap-2 rounded-xl bg-volt px-3.5 py-2 font-display text-xs font-bold tracking-wide text-ink uppercase shadow-[3px_4px_0_rgba(0,0,0,.45)] sm:text-sm",
                      layout.tag,
                    )}
                  >
                    <Icon className="size-4.5 sm:size-5" />
                    {photo.label}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </StaggerReveal>
    </div>
  );
}

/** Hand-drawn marks around the collage. Pure decoration. */
function Doodles() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 400"
      preserveAspectRatio="none"
      fill="none"
      strokeLinecap="round"
      className="pointer-events-none absolute inset-0 size-full text-volt"
    >
      {/* Dashed path from the café card to the courts tag. */}
      <path
        d="M232 38c40-6 70 4 92 46"
        stroke="currentColor"
        strokeOpacity=".55"
        strokeWidth="1.5"
        strokeDasharray="4 5"
        vectorEffect="non-scaling-stroke"
      />
      {/* Little burst by the café card. */}
      <path
        d="M214 34l6 -12M224 42l12 -6M210 48l-2 -10"
        stroke="#fff"
        strokeOpacity=".8"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />
      {/* Sparkle top right. */}
      <path
        d="M366 24c2 10 5 13 14 15c-9 2-12 5-14 15c-2-10-5-13-14-15c9-2 12-5 14-15z"
        fill="currentColor"
      />
      {/* Loop on the right edge. */}
      <path
        d="M384 172c6 10 0 24-10 26c-8 2-10-8-4-12c8-4 14 6 8 16c-4 6-12 8-18 6"
        stroke="#fff"
        strokeWidth="2.5"
        vectorEffect="non-scaling-stroke"
      />
      {/* Zigzag under the snooker card. */}
      <path
        d="M30 388c12-6 24-8 30-6c-8 4-10 8-4 8c10 0 22-4 34-6"
        stroke="currentColor"
        strokeWidth="3"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
