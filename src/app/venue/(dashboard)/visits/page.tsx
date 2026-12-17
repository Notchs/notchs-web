import { Suspense } from "react";

import { VisitsScreen, venuePageMetadata } from "@/modules/venue-dashboard";

export const metadata = venuePageMetadata("visits");

export default function Page() {
  return (
    <Suspense>
      <VisitsScreen />
    </Suspense>
  );
}
