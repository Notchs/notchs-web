import { ArrowRightIcon } from "@/shared/components/icons";
import { ButtonLink } from "@/shared/components/ui/button";

import { applyHref, closingContent } from "../content";

/**
 * Closing call to action on a Graphite panel in both themes. The Volt button
 * is the panel's one accent, and Volt on Graphite stays readable (13.3:1).
 */
export function FoundingCta() {
  return (
    <div className="flex flex-col gap-8 rounded-3xl bg-graphite p-6 py-10 text-paper max-sm:items-center max-sm:text-center sm:p-10 lg:flex-row lg:items-center lg:justify-between lg:p-14">
      <div>
        <h2 className="font-display text-[clamp(1.875rem,1.1rem+3vw,3.25rem)] leading-[1.1] font-extrabold tracking-[-.01em] text-balance">
          {closingContent.title}
        </h2>
        <p className="mt-4 max-w-[46ch] text-[1.0625rem] leading-relaxed text-stone-light sm:text-lg">
          {closingContent.body}
        </p>
      </div>
      <ButtonLink variant="volt" size="lg" href={applyHref}>
        {closingContent.cta}
        <ArrowRightIcon className="size-4.5 transition-transform duration-150 group-hover:translate-x-0.5" />
      </ButtonLink>
    </div>
  );
}
