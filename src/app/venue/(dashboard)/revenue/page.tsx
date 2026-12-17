import { RevenueScreen, venuePageMetadata } from "@/modules/venue-dashboard";

export const metadata = venuePageMetadata("revenue");

export default function Page() {
  return <RevenueScreen />;
}
