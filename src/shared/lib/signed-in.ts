/*
 * Remembers that a customer signed in on this device, so public pages ask
 * the API about them only when there is someone to ask about (asking for
 * everyone else would fail with a 401). It is only a hint: no token and
 * nothing about the person. The API still checks the login itself.
 */
const KEY = "notchs-signed-in";

export function rememberSignedIn() {
  try {
    window.localStorage.setItem(KEY, "1");
  } catch {
    // Blocked storage: public pages treat them as a visitor.
  }
}

export function forgetSignedIn() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // Nothing was stored.
  }
}

export function wasSignedIn() {
  try {
    return window.localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}
