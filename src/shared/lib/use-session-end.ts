"use client";

import { useEffect, useState } from "react";

import { leaveTo, loginHref } from "./login-return";
import { onSessionEnd, type SessionAudience, type SessionEnd } from "./session";

/**
 * For the frame around an app's logged-in pages. When the login ends it is
 * true, so the frame stops drawing them, and the login page opens.
 */
export function useSessionEnd(
  audience: SessionAudience,
  {
    login,
    home,
  }: {
    login: string;
    /**
     * Where that login page goes by itself. Any other page is remembered, to
     * return to; leave it out if the login page can't send people back.
     */
    home?: string;
  },
) {
  const [end, setEnd] = useState<SessionEnd | null>(null);

  // Calls that fail together each say so: the first one knows why.
  useEffect(
    () => onSessionEnd(audience, (next) => setEnd((first) => first ?? next)),
    [audience],
  );

  useEffect(() => {
    if (!end) return;
    const { pathname, search } = window.location;
    const returns = home !== undefined && !isSamePath(pathname, home);
    leaveTo(
      loginHref(login, {
        expired: end.expired,
        from: returns ? `${pathname}${search}` : undefined,
      }),
    );
  }, [end, login, home]);

  return end !== null;
}

/** `home` may be a full address (the venue site's own host). */
const isSamePath = (pathname: string, home: string) =>
  pathname === new URL(home, window.location.origin).pathname;
