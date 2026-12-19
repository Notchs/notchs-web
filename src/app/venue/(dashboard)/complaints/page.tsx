import { ComplaintsScreen, venuePageMetadata } from "@/modules/venue-dashboard";

export const metadata = venuePageMetadata("complaints");

export default function Page() {
  return <ComplaintsScreen />;
}
