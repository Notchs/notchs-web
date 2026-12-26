import { ApiError, type ApiRequestOptions } from "./api-client";

type Request = <T>(path: string, options?: ApiRequestOptions) => Promise<T>;

/**
 * Wraps a logged-in app's requests to notice the API refusing one because of
 * the person's role: the Notchs team can change a role while a page is open.
 * `codes` are the API's error codes that mean this.
 */
export function watchRefusals(call: Request, codes: readonly string[]) {
  const listeners = new Set<() => void>();

  const isRefused = (error: unknown): error is ApiError =>
    error instanceof ApiError && codes.includes(error.code);

  /** Calls `listener` on each refused call. Returns how to stop. */
  function onRefused(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }

  async function request<T>(path: string, options?: ApiRequestOptions) {
    try {
      return await call<T>(path, options);
    } catch (error) {
      if (isRefused(error)) for (const listener of [...listeners]) listener();
      throw error;
    }
  }

  return { request, isRefused, onRefused };
}
