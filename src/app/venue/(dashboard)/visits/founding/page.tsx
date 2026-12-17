import {
  FoundingVenueScreen,
  venuePageMetadata,
} from "@/modules/venue-dashboard";

export const metadata = venuePageMetadata("foundingVenue");

export default function Page() {
  return <FoundingVenueScreen />;
}
