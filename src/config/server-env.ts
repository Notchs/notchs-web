import "server-only";

/**
 * Environment variables that are secret, read at runtime on the server only.
 * Never import this from client code: these values must not reach the browser.
 *
 * Each value is read when it is used, not once when this file loads: on
 * Cloudflare the secrets reach `process.env` only with the first request,
 * after the proxy's code has loaded.
 */
export const serverEnv = {
  /** The shared team login for test links. Set in the host's dashboard for test builds. */
  get teamUsername() {
    return (process.env.TEAM_USERNAME ?? "").trim();
  },
  get teamPassword() {
    return process.env.TEAM_PASSWORD ?? "";
  },
  /**
   * Shared with the API only (its PROXY_SECRET). Sent with every proxied API
   * call so the API can trust the visitor's address that comes with it.
   */
  get apiProxySecret() {
    return (process.env.API_PROXY_SECRET ?? "").trim();
  },
};
