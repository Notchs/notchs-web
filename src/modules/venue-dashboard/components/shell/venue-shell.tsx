"use client";

import type { ReactNode } from "react";

import { DateRangeProvider } from "../../hooks/use-date-range";
import { SessionProvider } from "../../hooks/use-session";
import { ToastProvider } from "../../hooks/use-toast";
import { VenueDraftProvider } from "../../hooks/use-venue-draft";
import { jetbrainsMono } from "@/shared/lib/mono-font";
import { VenueSidebar } from "./venue-sidebar";
import { VenueTabBar } from "./venue-tab-bar";

/**
 * Frame of every dashboard page: a sidebar on desktop, an icon rail on
 * tablets and a tab bar on phones. Always the Paper theme, as designed.
 */
export function VenueShell({ children }: { children: ReactNode }) {
  return (
    <div
      className={`${jetbrainsMono.variable} row-span-full grid h-svh grid-cols-1 grid-rows-[minmax(0,1fr)_auto] overflow-hidden bg-background tone-paper text-foreground sm:grid-cols-[68px_minmax(0,1fr)] sm:grid-rows-1 wide:grid-cols-[248px_minmax(0,1fr)]`}
    >
      <ToastProvider>
        <SessionProvider>
          <DateRangeProvider>
            <VenueDraftProvider>
              <VenueSidebar />
              {children}
              <VenueTabBar />
            </VenueDraftProvider>
          </DateRangeProvider>
        </SessionProvider>
      </ToastProvider>
    </div>
  );
}
