import { ListingScreen, venuePageMetadata } from "@/modules/venue-dashboard";

export const metadata = venuePageMetadata("listing");

export default function Page() {
  return <ListingScreen />;
}
