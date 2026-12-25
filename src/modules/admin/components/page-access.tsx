"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

import { adminContent, adminSectionAt } from "../content";
import { AdminPageHeader } from "./admin-page-header";
import { useCanOpen } from "./use-can";

/**
 * Every admin page is drawn through this: without the section's "view" tick it
 * says so instead, and the page asks the API for nothing.
 */
export function PageAccess({ children }: { children: ReactNode }) {
  const section = adminSectionAt(usePathname());
  const canOpen = useCanOpen();
  if (!section || canOpen(section)) return children;
  return (
    <AdminPageHeader
      title={section.label}
      description={adminContent.noAccess}
    />
  );
}
