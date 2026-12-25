import type { ReactNode } from "react";

import { AdminGate, AdminShell, AdminThemeMarker } from "@/modules/admin";

export default function AdminPanelLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <>
      <AdminThemeMarker />
      <AdminGate>
        <AdminShell>{children}</AdminShell>
      </AdminGate>
    </>
  );
}
