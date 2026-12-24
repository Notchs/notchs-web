import { apiConfig } from "@/config/api";
import type { ApiFailure } from "@/shared/types/api";

/** Thrown for every non-2xx response, carrying the backend's error code. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(
    status: number,
    code: string,
    message: string,
    details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

type QueryValue = string | number | boolean | null | undefined;

export type ApiRequestOptions = Omit<RequestInit, "body"> & {
  /** Sent as JSON, or as multipart/form-data when it is a FormData. */
  body?: unknown;
  /** Appended as a query string; null and undefined values are skipped. */
  query?: Record<string, QueryValue>;
};

/** Relative in the browser (same-origin proxy), absolute on the server. */
function buildUrl(path: string, query: ApiRequestOptions["query"] = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value != null) params.set(key, String(value));
  }
  const search = params.size > 0 ? `?${params}` : "";
  return `${apiConfig.baseUrl}${path}${search}`;
}

/**
 * Single entry point for backend calls. `path` is relative to the API base,
 * e.g. `apiRequest<HealthStatus>("/health")`.
 */
export async function apiRequest<T>(
  path: string,
  { body, query, headers, ...init }: ApiRequestOptions = {},
): Promise<T> {
  const requestHeaders = new Headers(headers);
  requestHeaders.set("Accept", "application/json");
  // The browser sets a FormData's Content-Type itself, with its boundary.
  const isForm = typeof FormData !== "undefined" && body instanceof FormData;
  if (body !== undefined && !isForm) {
    requestHeaders.set("Content-Type", "application/json");
  }

  const response = await fetch(buildUrl(path, query), {
    ...init,
    headers: requestHeaders,
    body: isForm ? body : body === undefined ? undefined : JSON.stringify(body),
  });

  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const error = (payload as Partial<ApiFailure> | null)?.error;
    throw new ApiError(
      response.status,
      error?.code ?? "http_error",
      error?.message ?? response.statusText,
      error?.details,
    );
  }

  return payload as T;
}

const VALUE_ERROR = /^Value error, /;

/**
 * The words to show for a failed call: the API's own message (each one is
 * written for the person using the screen), or `fallback` when there is none
 * fit to show: no answer, a server fault, a lost login, or a validation error
 * that isn't one of the API's own sentences.
 */
export function userMessage(error: unknown, fallback: string): string {
  if (!(error instanceof ApiError)) return fallback;
  if (error.status >= 500 && error.status !== 503) return fallback;
  if (error.status === 401 || error.code === "http_error") return fallback;
  if (error.code === "validation_error") {
    const first = Array.isArray(error.details) ? error.details[0] : null;
    const message =
      first && typeof first === "object" && "msg" in first
        ? String(first.msg)
        : "";
    return VALUE_ERROR.test(message)
      ? message.replace(VALUE_ERROR, "")
      : fallback;
  }
  return error.message || fallback;
}
