"use client";

import { useCallback, useRef, useState } from "react";

import { ApiError } from "@/shared/lib/api-client";

import { adminContent } from "../content";
import { isRefused } from "../lib/api";

/**
 * Runs one change at a time (no double submits) and keeps its error message:
 * `describe`'s words for an error, else the API's own.
 */
export function useAdminAction(
  describe?: (error: ApiError) => string | undefined,
) {
  const running = useRef(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const run = useCallback(
    async (action: () => Promise<unknown>, onDone?: () => void) => {
      if (running.current) return false;
      running.current = true;
      setBusy(true);
      setMessage(null);
      try {
        await action();
        onDone?.();
        return true;
      } catch (error) {
        setMessage(
          isRefused(error)
            ? adminContent.denied
            : error instanceof ApiError && error.status < 500
              ? (describe?.(error) ?? error.message)
              : adminContent.actionFailed,
        );
        return false;
      } finally {
        running.current = false;
        setBusy(false);
      }
    },
    [describe],
  );
  return { run, busy, message };
}
