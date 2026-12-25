import { Suspense } from "react";

import { AdminAuditLog, adminSectionMetadata } from "@/modules/admin";

export const metadata = adminSectionMetadata("auditLog");

export default function AdminAuditLogPage() {
  return (
    <Suspense>
      <AdminAuditLog />
    </Suspense>
  );
}
