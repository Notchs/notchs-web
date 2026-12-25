import type { ReactNode } from "react";

import { AdminAddress, AdminGate, AdminShell } from "@/modules/admin";

export default function AdminPanelLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <>
      <AdminAddress />
      <AdminGate>
        <AdminShell>{children}</AdminShell>
      </AdminGate>
    </>
  );
}
