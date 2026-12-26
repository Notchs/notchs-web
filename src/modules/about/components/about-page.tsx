import Image from "next/image";
import Link from "next/link";

import { routes } from "@/config/routes";
import { LandingShell, SectionHeading } from "@/modules/landing";
import { VerifiedIcon } from "@/shared/components/brand/verified-icon";
import { ArrowRightIcon } from "@/shared/components/icons";
import { Section } from "@/shared/components/layout/section";
import { ButtonLink } from "@/shared/components/ui/button";

import {
  beliefsContent,
  closingContent,
  nameContent,
  privacyContent,
  problemContent,
  teamContent,
  venuesContent,
  whatContent,
} from "../content";
import teamImage from "../images/team.webp";
import { AboutHero } from "./about-hero";

/**
 * Dark panel, lifted off the page: Graphite on the Ink page (dark theme), Ink
 * on Paper (light). Stone Light for muted text keeps 4.5:1 on Graphite. Its
 * cards are Paper in dark theme, Stone in light.
 */
const inkPanel =
  "rounded-3xl bg-graphite tone-ink [--muted:var(--color-stone-light)] light:bg-ink shadow-[var(--surface-shadow-ink)]";

const bodyText = "text-[1.0625rem] leading-relaxed text-muted sm:text-lg";

/*
 * Tally five (||||/), path data from the Brand Kit file
 * (public/brand/notchs-tally-five.svg) without its Volt tile. Decorative.
 */
function TallyMark({ className }: { className?: string }) {
  return (
    <svg viewBox="140 200 744 624" aria-hidden="true" className={className}>
      <g fill="currentColor">
        <path d="M184.32,238.93 h87.38 v546.13 h-87.38 Z M373.65,238.93 h87.38 v546.13 h-87.38 Z M562.97,238.93 h87.38 v546.13 h-87.38 Z M752.30,238.93 h87.38 v546.13 h-87.38 Z" />
        <rect
          x="145.00"
          y="462.85"
          width="734.00"
          height="98.30"
          rx="49.15"
          transform="rotate(-30 512.0 512.0)"
        />
      </g>
    </svg>
  );
}

/** /about: why Notchs exists, what it is, where the name comes from and what it stands for. */
export function AboutPage() {
  return (
    <LandingShell>
      <main>
        {/* 1. Hero */}
        <AboutHero />

        {/* 2. The problem: opposite tone to the page, like the landing bands (Paper in dark, Ink in light). */}
        <Section className="pt-0 sm:pt-0">
          <div className="grid gap-8 rounded-3xl border border-line bg-background p-6 py-10 tone-paper sm:p-10 lg:grid-cols-2 lg:gap-16 lg:p-14 light:tone-ink">
            <SectionHeading
              kicker={problemContent.kicker}
              title={problemContent.title}
            />
            <div className="grid content-start gap-5">
              {problemContent.paragraphs.map((text) => (
                <p key={text} className={bodyText}>
                  {text}
                </p>
              ))}
              <p className="text-lg font-semibold sm:text-xl">
                {problemContent.closing}
              </p>
            </div>
          </div>
        </Section>

        {/* 3. What Notchs is */}
        <Section className="pt-0 sm:pt-0">
          <SectionHeading
            kicker={whatContent.kicker}
            title={whatContent.title}
            className="mb-10 sm:mb-12"
          />
          <ol className="grid gap-4 md:grid-cols-3">
            {whatContent.steps.map((step, i) => (
              <li
                key={step.title}
                className="rounded-2xl bg-block p-6 pt-8 notch sm:p-8 sm:pt-10"
              >
                <p className="font-mono text-sm font-semibold text-muted">
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-3 font-display text-xl font-extrabold tracking-[-.01em]">
                  {step.title}
                </h3>
                <p className="mt-3 leading-relaxed text-muted">{step.body}</p>
              </li>
            ))}
          </ol>
        </Section>

        {/* 4. Why "Notchs" */}
        <Section className="pt-0 sm:pt-0">
          <div className="relative overflow-hidden rounded-3xl bg-block p-6 py-10 sm:p-10 lg:p-14">
            <TallyMark className="pointer-events-none absolute -right-16 -bottom-20 w-72 text-foreground opacity-[.06] sm:w-[26rem] lg:-right-10 lg:w-[34rem]" />
            <div className="relative grid gap-8 lg:grid-cols-2 lg:gap-16">
              <SectionHeading
                kicker={nameContent.kicker}
                title={nameContent.title}
              />
              <div className="grid content-start gap-5">
                {nameContent.paragraphs.map((text) => (
                  <p key={text} className={bodyText}>
                    {text}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </Section>

        {/* 5. What we believe */}
        <Section className="pt-0 sm:pt-0">
          <div className={`${inkPanel} p-6 py-10 sm:p-10 lg:p-14`}>
            <SectionHeading
              kicker={beliefsContent.kicker}
              title={beliefsContent.title}
              className="mb-10 sm:mb-12"
            />
            <ul className="grid gap-4 sm:grid-cols-2">
              {beliefsContent.items.map((item) => (
                <li
                  key={item.title}
                  className="rounded-2xl bg-background p-6 tone-paper sm:p-8 light:bg-stone"
                >
                  {/* Volt never sits on Paper or Stone: Ink tick on both. */}
                  <VerifiedIcon className="size-7 text-ink" />
                  <h3 className="mt-5 font-display text-xl font-extrabold tracking-[-.01em]">
                    {item.title}
                  </h3>
                  <p className="mt-3 leading-relaxed text-muted light:text-ink">
                    {item.body}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </Section>

        {/* Who we are */}
        <Section className="pt-0 sm:pt-0">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
            <SectionHeading
              kicker={teamContent.kicker}
              title={teamContent.title}
              description={teamContent.body}
            />
            <Image
              src={teamImage}
              alt={teamContent.imageAlt}
              sizes="(min-width: 641px) 530px, 296px"
              className="mx-auto h-auto w-full max-w-74 rounded-3xl sm:max-w-[530px]"
            />
          </div>
        </Section>

        {/* 6. For venues */}
        <Section className="pt-0 sm:pt-0">
          <div className="grid gap-8 rounded-3xl border border-line p-6 py-10 sm:p-10 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-16 lg:p-14">
            <SectionHeading
              kicker={venuesContent.kicker}
              title={venuesContent.title}
              description={venuesContent.body}
            />
            <ButtonLink
              variant="primary"
              size="lg"
              href={routes.venues}
              className="w-full sm:w-auto"
            >
              {venuesContent.cta}
              <ArrowRightIcon className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" />
            </ButtonLink>
          </div>
        </Section>

        {/* 7. Privacy promise */}
        <Section className="pt-0 sm:pt-0">
          <div className="rounded-3xl bg-block p-6 sm:p-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <h2 className="font-display text-xl font-extrabold tracking-[-.01em]">
                {privacyContent.title}
              </h2>
              <Link
                href={routes.privacy}
                className="group inline-flex min-h-11 items-center gap-2 font-semibold underline decoration-line decoration-2 underline-offset-[6px] hover:decoration-current"
              >
                {privacyContent.link}
                <ArrowRightIcon className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" />
              </Link>
            </div>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {privacyContent.items.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <VerifiedIcon className="mt-0.5 size-5 flex-none" />
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </Section>

        {/* Closing */}
        <Section className="pt-0 sm:pt-0">
          <div className="flex flex-col gap-6 border-t border-line pt-10 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-display text-2xl font-extrabold tracking-[-.01em] sm:text-3xl">
              {closingContent.title}
            </h2>
            <div className="flex flex-wrap gap-x-8">
              <Link
                href={routes.contact}
                className="group inline-flex min-h-11 items-center gap-2 font-semibold underline decoration-line decoration-2 underline-offset-[6px] hover:decoration-current"
              >
                {closingContent.contact}
                <ArrowRightIcon className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" />
              </Link>
              <Link
                href={routes.mission}
                className="inline-flex min-h-11 items-center text-muted underline decoration-line underline-offset-[6px] hover:text-foreground"
              >
                {closingContent.mission}
              </Link>
            </div>
          </div>
        </Section>
      </main>
    </LandingShell>
  );
}
