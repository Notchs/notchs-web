import Image from "next/image";
import Link from "next/link";

import { routes } from "@/config/routes";
import { VerifiedIcon } from "@/shared/components/brand/verified-icon";
import { ArrowRightIcon } from "@/shared/components/icons";

import { venuesContent } from "../content";
import { SectionHeading } from "./section-heading";
import { StaggerReveal } from "./stagger-reveal";
import { VenueBento } from "./venue-bento";

/**
 * An Ink panel for venue owners: the pitch beside a mosaic of venue photos.
 * On phones one photo sits behind the text under Ink instead of the mosaic,
 * so the panel stays short.
 */
export function ForVenues() {
  const [cover] = venuesContent.photos;

  return (
    <div className="relative grid reveal overflow-hidden rounded-3xl bg-ink text-paper lg:grid-cols-2">
      {/* Phones: one photo behind the text. */}
      <div className="absolute inset-0 sm:hidden">
        <Image
          src={cover.image.src}
          alt={cover.image.alt}
          fill
          sizes="100vw"
          placeholder="blur"
          className="object-cover"
        />
        {/* Ink over the photo keeps the text readable. */}
        <div aria-hidden="true" className="absolute inset-0 bg-ink/82" />
      </div>

      {/* Larger screens: the venue photo mosaic. */}
      <div className="relative hidden sm:block lg:order-last">
        <VenueBento
          photos={venuesContent.photos}
          label={venuesContent.stackLabel}
        />
      </div>

      <div className="relative p-5 py-8 sm:p-10 lg:p-14">
        <SectionHeading
          kicker={venuesContent.kicker}
          title={venuesContent.title}
          description={venuesContent.description}
          onInk
        />
        {/* Each point lights up in turn as the list scrolls into view. */}
        <StaggerReveal>
          <ul className="mt-6 grid gap-2.5 max-sm:mx-auto max-sm:w-fit sm:mt-8 sm:gap-3.5">
            {venuesContent.points.map((point, index) => (
              <li
                key={point}
                style={{ transitionDelay: `${index * 220}ms` }}
                className="flex items-start gap-3 text-[.9375rem] transition-colors duration-500 group-data-[reveal=hidden]/reveal:text-stone-light group-data-[reveal=hidden]/reveal:transition-none sm:text-base"
              >
                <VerifiedIcon
                  style={{ transitionDelay: `${index * 220}ms` }}
                  className="mt-0.5 size-5 flex-none text-volt transition-[opacity,scale] duration-500 ease-(--ease-notch) group-data-[reveal=hidden]/reveal:scale-75 group-data-[reveal=hidden]/reveal:opacity-30 group-data-[reveal=hidden]/reveal:transition-none"
                />
                {point}
              </li>
            ))}
          </ul>
        </StaggerReveal>
        <div className="mt-8 flex w-fit rounded-xl bg-graphite max-sm:mx-auto sm:mt-10">
          <Link
            href={`${routes.venueLogin}?view=apply`}
            className="group inline-flex min-h-12 w-full items-center justify-center gap-2 px-6 py-3 text-center font-semibold"
          >
            {venuesContent.cta}
            <ArrowRightIcon className="size-4.5 transition-transform duration-150 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
