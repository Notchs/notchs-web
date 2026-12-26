"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { venueRoutes } from "@/config/routes";
import { NotchLoader } from "@/shared/components/ui/notch-loader";

import { content, pageTitles } from "../../content";
import { useCanOpen } from "../../hooks/use-can";
import { useVenuePath } from "../../hooks/use-venue-path";
import { firstPage, venuePageAt } from "../../lib/access";
import { VenuePage } from "./venue-page";

/**
 * Every dashboard page is drawn through this: without its tick it says so
 * instead, and the page asks the API for nothing. Overview is where a login
 * lands, so one that can't see it goes to the first page it can.
 */
export function PageAccess({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { isPage } = useVenuePath();
  const canOpen = useCanOpen();
  const page = venuePageAt(pathname);
  const isAllowed = !page || canOpen(pathname);
  const landing =
    !isAllowed && isPage(venueRoutes.overview)
      ? (firstPage(canOpen) ?? venueRoutes.settings)
      : null;

  useEffect(() => {
    if (landing) router.replace(landing);
  }, [landing, router]);

  if (isAllowed) return children;
  if (landing) {
    return (
      <div className="grid place-items-center">
        <NotchLoader label={content.common.loading} />
      </div>
    );
  }
  return (
    <VenuePage title={pageTitles[page.title]}>
      <p role="status" className="m-0 text-muted">
        {content.common.noAccess}
      </p>
    </VenuePage>
  );
}
