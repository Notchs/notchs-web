import { Suspense } from "react";

import { AdminCustomers, adminSectionMetadata } from "@/modules/admin";

export const metadata = adminSectionMetadata("customers");

export default function AdminCustomersPage() {
  return (
    <Suspense>
      <AdminCustomers />
    </Suspense>
  );
}
