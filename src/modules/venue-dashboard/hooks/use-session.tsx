"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { routes } from "@/config/routes";
import { ApiError } from "@/shared/lib/api-client";
import { useRoleWatch } from "@/shared/lib/use-role-watch";
import { useSessionEnd } from "@/shared/lib/use-session-end";

import { SessionCheck } from "../components/shell/session-check";
import { content } from "../content";
import { onRefused } from "../services/api.provider";
import { venueData } from "../services/venue-data.service";
import type { SessionResponse } from "../types";
import { useVenueQuery } from "./use-venue-query";

type SessionState = {
  data: SessionResponse | undefined;
  refresh: () => void;
  /** Takes the dashboard off the screen, for logging out. */
  close: () => void;
};

const SessionContext = createContext<SessionState | null>(null);

/**
 * Nothing of the dashboard is drawn, not even its menu, until the API says
 * who is logged in. Someone who isn't, or whose login ends while the page is
 * open, goes to the login page. The server can't decide this: the cookie that renews a login only goes to the API.
 */
export function SessionProvider({ children }: { children: ReactNode }) {
  const ended = useSessionEnd("venue", {
    login: routes.venueLogin,
    home: routes.venueHome,
  });
  const { data: latest, error, refresh } = useVenueQuery(venueData.getSession);
  // Kept when asking again fails: that must not close a page being worked on.
  const [known, setKnown] = useState<SessionResponse>();
  if (latest && latest !== known) setKnown(latest);
  const data = latest ?? known;
  const loggedOut = error instanceof ApiError && error.status === 401;
  // Once open it stays open while the session is read again in the background.
  const [isOpen, setIsOpen] = useState(false);
  const [isClosed, setIsClosed] = useState(false);
  if (data && !isOpen) setIsOpen(true);
  if (loggedOut && isOpen) setIsOpen(false);

  // The Back button can bring this page back as it was left: ask again.
  useEffect(() => {
    if (!isClosed) return;
    const checkAgain = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload();
    };
    window.addEventListener("pageshow", checkAgain);
    return () => window.removeEventListener("pageshow", checkAgain);
  }, [isClosed]);

  const close = useCallback(() => setIsClosed(true), []);
  const value = useMemo(
    () => ({ data, refresh, close }),
    [data, refresh, close],
  );

  if (!isOpen || isClosed || ended) {
    return (
      <SessionCheck
        onRetry={error && !loggedOut && !isClosed ? refresh : undefined}
      />
    );
  }
  return (
    <SessionContext.Provider value={value}>
      <RoleWatch askAgain={refresh} />
      {children}
    </SessionContext.Provider>
  );
}

/** Its own component, drawn only once someone is logged in: see useRoleWatch. */
function RoleWatch({ askAgain }: { askAgain: () => void }) {
  useRoleWatch({ onRefused, askAgain, refusedWords: content.common.refused });
  return null;
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) throw new Error("useSession needs SessionProvider");
  return context;
}
