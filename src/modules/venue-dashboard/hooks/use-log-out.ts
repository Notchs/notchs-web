"use client";

import { useCallback } from "react";

import { routes } from "@/config/routes";

import { apiProvider } from "../services/api.provider";
import { useSession } from "./use-session";
import { useVenueDraft } from "./use-venue-draft";

/** Ends the session and goes to the login page, unless edits hold it back. */
export function useLogOut() {
  const { close } = useSession();
  const { holdNavigation } = useVenueDraft();
  return useCallback(() => {
    if (holdNavigation(routes.venueLogin)) return;
    close();
    // The login is real even on example data, so this always ends it;
    // otherwise the login page would send the owner straight back here.
    void apiProvider
      .logOut()
      .catch(() => {})
      // A full page load, so nothing of the dashboard stays in memory.
      .finally(() => window.location.assign(routes.venueLogin));
  }, [close, holdNavigation]);
}
