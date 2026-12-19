import { VerifyScreen, venuePageMetadata } from "@/modules/venue-dashboard";

export const metadata = venuePageMetadata("verify");

export default function Page() {
  return <VerifyScreen />;
}
