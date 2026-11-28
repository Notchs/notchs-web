import { Section } from "@/shared/components/layout/section";

import { placesContent, sectionIds } from "../content";
import { jetbrainsMono } from "@/shared/lib/mono-font";
import { AudienceSplit } from "./audience-split";
import { CityPulse } from "./city-pulse";
import { Collect } from "./collect";
import { Faq } from "./faq";
import { ForVenues } from "./for-venues";
import { Hero } from "./hero";
import { LandingFooter } from "./landing-footer";
import { LandingHeader } from "./landing-header";
import { LandingProvider } from "./landing-provider";
import { Moments } from "./moments";
import { NotchDemo } from "./notch-demo";
import { PlaceCards } from "./places";
import { SectionHeading } from "./section-heading";
import { StructuredData } from "./structured-data";

export function LandingPage() {
  return (
    <LandingProvider>
      <StructuredData />
      <LandingHeader />
      <main data-smooth-scroll className={jetbrainsMono.variable}>
        <Hero />

        <Section className="pt-0 sm:pt-0">
          <AudienceSplit />
        </Section>

        <Section id={sectionIds.howItWorks}>
          <NotchDemo />
        </Section>

        <Section id={sectionIds.rewards}>
          <Collect />
        </Section>

        <Section id={sectionIds.places}>
          <SectionHeading
            kicker={placesContent.kicker}
            title={placesContent.title}
            description={placesContent.description}
            className="mb-12 reveal"
          />
          <PlaceCards />
        </Section>

        <Section id={sectionIds.map}>
          <CityPulse />
        </Section>

        <Section id={sectionIds.moments}>
          <Moments />
        </Section>

        <Section id={sectionIds.venues}>
          <ForVenues />
        </Section>

        <Section id={sectionIds.faq}>
          <Faq />
        </Section>
      </main>
      <LandingFooter />
    </LandingProvider>
  );
}
