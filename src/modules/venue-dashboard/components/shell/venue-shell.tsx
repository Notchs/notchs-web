"use client";

import type { ReactNode } from "react";

import { DashboardFrame } from "@/shared/components/dashboard/shell";

import { DateRangeProvider } from "../../hooks/use-date-range";
import { SessionProvider } from "../../hooks/use-session";
import { ToastProvider } from "@/shared/components/dashboard/toast";
import { VenueDraftProvider } from "../../hooks/use-venue-draft";
import { VenueLinkGuard } from "../ui/guarded-link";
import { PageAccess } from "./page-access";
import { VenueSidebar } from "./venue-sidebar";
import { VenueTabBar } from "./venue-tab-bar";

/** The dashboard frame with the venue's sidebar, tab bar and providers. */
export function VenueShell({ children }: { children: ReactNode }) {
  return (
    <DashboardFrame>
      <ToastProvider>
        <SessionProvider>
          <DateRangeProvider>
            <VenueDraftProvider>
              <VenueLinkGuard>
                <VenueSidebar />
                <PageAccess>{children}</PageAccess>
                <VenueTabBar />
              </VenueLinkGuard>
            </VenueDraftProvider>
          </DateRangeProvider>
        </SessionProvider>
      </ToastProvider>
    </DashboardFrame>
  );
}
