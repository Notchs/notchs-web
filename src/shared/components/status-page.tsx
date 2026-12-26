import type { ReactNode } from "react";

import { routes } from "@/config/routes";
import { siteConfig } from "@/config/site";
import { ArrowLeftIcon } from "@/shared/components/icons";
import { HeroSection } from "@/shared/components/layout/hero-section";
import { LogoOnlyHeader } from "@/shared/components/layout/logo-only-header";
import { PageShell } from "@/shared/components/layout/page-shell";
import { ButtonLink } from "@/shared/components/ui/button";

type StatusPageProps = {
  /** Optional first row, above the artwork and text, e.g. a back link. */
  before?: ReactNode;
  /** Small label above the title, e.g. "Error 404". */
  kicker: string;
  title: string;
  description?: string;
  mark: ReactNode;
  /** Overrides the artwork's size, e.g. for a QR that must stay scannable. */
  markClassName?: string;
  /** Replaces the default "back home" action. */
  action?: ReactNode;
  /** "alert" shows the description in the Unnotched coral, for errors. */
  tone?: "default" | "alert";
  /** "logo" drops the nav bar and footer, keeping only the logo (error pages). */
  frame?: "full" | "logo";
};

function BackHomeLink() {
  return (
    <ButtonLink variant="primary" size="lg" href={routes.home}>
      <ArrowLeftIcon className="size-4.5 transition-transform duration-250 ease-notch group-hover:-translate-x-[3px]" />
      Back to {siteConfig.name}
    </ButtonLink>
  );
}

/** Full page for errors and access states (403, 404, unexpected errors). */
export function StatusPage({
  before,
  kicker,
  title,
  description,
  mark,
  markClassName,
  action = <BackHomeLink />,
  tone = "default",
  frame = "full",
}: StatusPageProps) {
  const hero = (
    <HeroSection
      before={before}
      kicker={kicker}
      title={title}
      description={description}
      descriptionClassName={tone === "alert" ? "text-unnotched" : undefined}
      mark={mark}
      markClassName={markClassName}
    >
      <div className="mt-10 animate-fade-in [animation-delay:450ms]">
        {action}
      </div>
    </HeroSection>
  );

  if (frame === "logo") {
    return (
      <>
        <LogoOnlyHeader />
        {hero}
      </>
    );
  }

  return <PageShell>{hero}</PageShell>;
}
