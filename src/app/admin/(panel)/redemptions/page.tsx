import { Suspense } from "react";

import { AdminRedemptions, adminSectionMetadata } from "@/modules/admin";

export const metadata = adminSectionMetadata("redemptions");

export default function AdminRedemptionsPage() {
  return (
    <Suspense>
      <AdminRedemptions />
    </Suspense>
  );
}
