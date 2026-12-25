import type { ReactNode } from "react";

import {
  AdminAddress,
  AdminGate,
  AdminShell,
  AdminThemeMarker,
} from "@/modules/admin";

export default function AdminPanelLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <>
      <AdminAddress />
      <AdminThemeMarker />
      <AdminGate>
        <AdminShell>{children}</AdminShell>
      </AdminGate>
    </>
  );
}
