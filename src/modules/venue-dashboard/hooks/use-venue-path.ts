"use client";

import { usePathname } from "next/navigation";

import { venueConfig } from "@/config/venue";

/** "/venue/visits" -> "/visits"; other paths unchanged. */
function withoutAppPath(path: string) {
  const { appPath } = venueConfig;
  return path === appPath || path.startsWith(`${appPath}/`)
    ? path.slice(appPath.length) || "/"
    : path;
}

/**
 * Says whether a dashboard link is the page being shown. Behind the venue
 * host the server sees /venue/visits and the browser /visits, and on team
 * builds the links have /venue too, so both sides are compared without it.
 */
export function useVenuePath() {
  const path = withoutAppPath(usePathname());
  return {
    isPage: (href: string) => path === withoutAppPath(href),
    /** Also true on the pages under it. */
    isUnder: (href: string) => {
      const base = withoutAppPath(href);
      return path === base || path.startsWith(`${base}/`);
    },
  };
}
