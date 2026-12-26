/*
 * What a page hands to its login page when a login ends, in the address:
 * why (`ended=expired`) and where to go back to (`next=/venues`).
 */
const ENDED = "ended";
const EXPIRED = "expired";
const NEXT = "next";

/** The login page's address. Leave `from` out for apps without a way back. */
export function loginHref(
  login: string,
  { expired = false, from }: { expired?: boolean; from?: string } = {},
) {
  const params = new URLSearchParams();
  if (expired) params.set(ENDED, EXPIRED);
  if (from) params.set(NEXT, from);
  return params.size > 0 ? `${login}?${params}` : login;
}

/** Whether this login page was opened by an automatic logout. */
export const wasLoggedOut = () =>
  new URLSearchParams(window.location.search).get(ENDED) === EXPIRED;

/**
 * Where to go after logging in: the address's `next`, or `fallback`. Anyone
 * can write a link with a `next`, so it must be a path on this site. It is
 * read as the browser would read it, which also catches "/\t/other.site".
 */
export function nextAfterLogin(fallback: string) {
  const next = new URLSearchParams(window.location.search).get(NEXT);
  if (!next?.startsWith("/")) return fallback;
  let url: URL;
  try {
    url = new URL(next, window.location.origin);
  } catch {
    return fallback;
  }
  const path = `${url.pathname}${url.search}${url.hash}`;
  const isHere = url.origin === window.location.origin;
  return isHere && !path.startsWith("//") ? path : fallback;
}

/** A full page load, so nothing the person saw stays in memory. */
export const leaveTo = (href: string) => window.location.replace(href);
