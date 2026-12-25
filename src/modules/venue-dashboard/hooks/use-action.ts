"use client";

import { useCallback, useRef, useState } from "react";

import { userMessage } from "@/shared/lib/api-client";

import { content } from "../content";
import { isRefused } from "../services/api.provider";
import { useToast } from "@/shared/components/dashboard/toast";

/**
 * Runs a write once at a time, so a double click can't send it twice, and
 * reports the result as a toast: the API's own message when it refuses (e.g.
 * "This code has already been used"). Resolves to true on success.
 */
export function useAction() {
  const toast = useToast();
  const running = useRef(false);
  const [isBusy, setIsBusy] = useState(false);

  const run = useCallback(
    async (action: () => Promise<unknown>, success?: string) => {
      if (running.current) return false;
      running.current = true;
      setIsBusy(true);
      try {
        await action();
        if (success) toast(success);
        return true;
      } catch (error) {
        // A refusal is already on screen (RoleWatch).
        if (!isRefused(error)) {
          toast(userMessage(error, content.common.actionFailed));
        }
        return false;
      } finally {
        running.current = false;
        setIsBusy(false);
      }
    },
    [toast],
  );

  return { run, isBusy };
}
