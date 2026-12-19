import { CityBar, CityProvider } from "@/modules/city";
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
import { PlacesBoard } from "./places-board";
import { SectionHeading } from "./section-heading";
import { StructuredData } from "./structured-data";
import { WaveBand } from "./wave-band";

export function LandingPage() {
  return (
    <CityProvider>
      <LandingProvider>
        <StructuredData />
        <LandingHeader />
        <main data-smooth-scroll className={jetbrainsMono.variable}>
          <Hero />

          <Section className="pt-0 sm:pt-0">
            <CityBar mapId={sectionIds.map} className="mb-4" />
            <AudienceSplit />
          </Section>

          <WaveBand id={sectionIds.howItWorks}>
            <NotchDemo />
          </WaveBand>

          <Section id={sectionIds.rewards}>
            <Collect />
          </Section>

          <Section id={sectionIds.places}>
            {/* Board on the left, text on the right; text first on phones. */}
            <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16">
              <SectionHeading
                kicker={placesContent.kicker}
                title={placesContent.title}
                description={placesContent.description}
                className="reveal lg:order-2"
              />
              <div className="lg:order-1">
                <PlacesBoard />
              </div>
            </div>
          </Section>

          <Section id={sectionIds.map}>
            <CityPulse />
          </Section>

          <WaveBand id={sectionIds.moments}>
            <Moments />
          </WaveBand>

          <Section id={sectionIds.venues}>
            <ForVenues />
          </Section>

          <Section id={sectionIds.faq}>
            <Faq />
          </Section>
        </main>
        <LandingFooter />
      </LandingProvider>
    </CityProvider>
  );
}
