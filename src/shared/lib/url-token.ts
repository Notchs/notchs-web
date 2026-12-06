/**
 * Reads `?token=` from the address bar and removes it at once, so the token
 * isn't kept in history, bookmarks or referrers (CLAUDE.md §4: login links
 * must not show or send the token anywhere but the API call that uses it).
 * Browser only: call it from an effect or event handler.
 */
export function takeTokenFromUrl(): string | null {
  const url = new URL(window.location.href);
  const token = url.searchParams.get("token");
  if (token !== null) {
    url.searchParams.delete("token");
    window.history.replaceState(window.history.state, "", url);
  }
  return token;
}
