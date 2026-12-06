import { GiftIcon, MapPinIcon, ScanIcon } from "@/shared/components/icons";

import { heroContent } from "../content";
import { AccessButton } from "./access-button";
import { HeroShowcase } from "./hero-showcase";

const stepIcons = {
  scan: ScanIcon,
  visit: MapPinIcon,
  collect: GiftIcon,
} as const;

/** Hand-drawn stroke under the last headline word. */
function Underline() {
  return (
    <svg
      viewBox="0 0 300 24"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="absolute -bottom-[.14em] left-0 h-[.2em] w-full text-btn"
    >
      <path
        d="M4 16C70 7 160 5 296 10"
        fill="none"
        stroke="currentColor"
        strokeWidth="7"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Hero() {
  const lines = heroContent.titleLines;
  const last = lines.length - 1;

  return (
    <section
      id="top"
      className="mx-auto grid max-w-[1440px] gap-8 overflow-x-clip px-gutter pt-6 pb-10 sm:gap-10 sm:pt-8 sm:pb-20 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:items-center lg:gap-16 lg:pt-12 lg:pb-32"
    >
      <div className="max-sm:text-center">
        <h1 className="font-display text-[clamp(2.25rem,1rem+4.3vw,4.25rem)] leading-[1.06] font-extrabold tracking-[-.02em]">
          {lines.map((line, i) => (
            <span key={line} className="block">
              {i === last ? (
                <span className="relative inline-block">
                  {line}
                  <Underline />
                </span>
              ) : (
                line
              )}
            </span>
          ))}
        </h1>
        <p className="mt-6 max-w-[34ch] text-[1.0625rem] leading-relaxed text-muted max-sm:mx-auto sm:text-xl">
          {heroContent.description}
        </p>
        <div className="mt-8 flex animate-fade-in flex-col items-center gap-3 [animation-delay:450ms] sm:flex-row sm:items-center sm:gap-6">
          <AccessButton />
        </div>
        <ul className="mt-8 flex flex-wrap gap-2.5 max-sm:justify-center sm:gap-3">
          {heroContent.steps.map(({ icon, title, body }) => {
            const Icon = stepIcons[icon];
            return (
              <li
                key={title}
                className="flex items-center gap-2.5 rounded-2xl border border-line bg-card py-2 pr-4 pl-2 text-left"
              >
                <span className="grid size-9 flex-none place-items-center rounded-xl bg-block text-btn">
                  <Icon className="size-5" />
                </span>
                <span className="flex flex-col leading-tight">
                  <span className="text-sm font-semibold">{title}</span>
                  <span className="text-xs text-muted">{body}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      <HeroShowcase />
    </section>
  );
}
