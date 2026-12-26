import { Suspense } from "react";

import { AdminVenueDetailPage, adminVenueMetadata } from "@/modules/admin";

export const metadata = adminVenueMetadata;

async function Venue({ params }: PageProps<"/admin/venues/[code]">) {
  const { code } = await params;
  return <AdminVenueDetailPage code={code} />;
}

export default function AdminVenuePage(
  props: PageProps<"/admin/venues/[code]">,
) {
  return (
    <Suspense>
      <Venue {...props} />
    </Suspense>
  );
}
