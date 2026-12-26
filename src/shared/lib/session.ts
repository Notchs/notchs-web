import { ApiError, apiRequest, type ApiRequestOptions } from "./api-client";

/**
 * The `{audience}` in the API's `/auth/{audience}/refresh` and `/logout`:
 * one per app. Customers are "user" (not "customer").
 */
export type SessionAudience = "user" | "venue" | "admin";

/** Automatic logout: unused too long, or the login reached its longest time. */
const EXPIRED_CODE = "auth.session_expired";

const isUnauthorised = (error: unknown): error is ApiError =>
  error instanceof ApiError && error.status === 401;

/* ---------- Telling the pages that a login has ended ---------- */

export type SessionEnd = {
  /** True for an automatic logout, which the login page explains. */
  expired: boolean;
};

type EndListener = (end: SessionEnd) => void;

const endListeners: Record<SessionAudience, Set<EndListener>> = {
  user: new Set(),
  venue: new Set(),
  admin: new Set(),
};

/** Calls `listener` when this app's login ends. Returns how to stop. */
export function onSessionEnd(audience: SessionAudience, listener: EndListener) {
  endListeners[audience].add(listener);
  return () => {
    endListeners[audience].delete(listener);
  };
}

function announceEnd(audience: SessionAudience, error: ApiError) {
  const end = { expired: error.code === EXPIRED_CODE };
  for (const listener of [...endListeners[audience]]) listener(end);
}

/* ---------- Renewing ---------- */

/** Null once renewed, or the 401 that says the login has ended. */
type Renewal = Promise<ApiError | null>;

const renewing: Partial<Record<SessionAudience, Renewal>> = {};

/**
 * One tab at a time: two that renew with the same cookie would get a 401 for
 * the second one, which looks like a login that has ended.
 */
async function oneTabAtATime<T>(
  name: string,
  task: () => Promise<T>,
): Promise<T> {
  // Missing on plain http:// addresses other than localhost.
  const locks = typeof navigator === "undefined" ? undefined : navigator.locks;
  return locks ? await locks.request(name, task) : task();
}

/**
 * Swaps the refresh cookie for a new session; one renewal at a time per app.
 * Any failure other than a 401 (no connection, a server fault) is thrown: it
 * says nothing about the login.
 */
function renewSession(audience: SessionAudience): Renewal {
  renewing[audience] ??= oneTabAtATime(`notchs-renew-${audience}`, () =>
    apiRequest(`/auth/${audience}/refresh`, { method: "POST" }),
  )
    .then(
      () => null,
      (error: unknown) => {
        if (isUnauthorised(error)) return error;
        throw error;
      },
    )
    .finally(() => {
      renewing[audience] = undefined;
    });
  return renewing[audience];
}

/**
 * `apiRequest` for a logged-in app. The access cookie lasts 15 minutes, so a
 * call refused with a 401 renews the login and is sent once more. Nothing else
 * renews it: no timer may, or an unused login would never end.
 *
 * When the renewal is refused too, the login has ended: `onSessionEnd` hears
 * it and the call fails. Login and other `/auth/` calls are never retried.
 */
export function sessionRequest(audience: SessionAudience) {
  return async function request<T>(
    path: string,
    options?: ApiRequestOptions,
  ): Promise<T> {
    try {
      return await apiRequest<T>(path, options);
    } catch (error) {
      if (path.includes("/auth/") || !isUnauthorised(error)) throw error;
    }

    const refusal = await renewSession(audience);
    if (refusal) {
      announceEnd(audience, refusal);
      throw refusal;
    }

    try {
      return await apiRequest<T>(path, options);
    } catch (error) {
      if (isUnauthorised(error)) announceEnd(audience, error);
      throw error;
    }
  };
}

/** Ends the session; the API clears its cookies. */
export const endSession = (audience: SessionAudience) =>
  apiRequest(`/auth/${audience}/logout`, { method: "POST" });
