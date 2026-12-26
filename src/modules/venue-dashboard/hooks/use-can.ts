"use client";

import { useCallback } from "react";

import type { PermissionAction } from "@/shared/types/permissions";

import { venuePageAt } from "../lib/access";
import { useSession } from "./use-session";

/**
 * `can("rewards", "edit")`: whether the login's role allows it. Hide what it
 * doesn't; the API refuses it anyway.
 */
export function useCan() {
  const permissions = useSession().data?.permissions;
  return useCallback(
    (module: string, action: PermissionAction) =>
      // An API without venue roles sends no list, and refuses nothing.
      !permissions || permissions.includes(`${module}.${action}`),
    [permissions],
  );
}

/** Whether the login can open the page a link goes to. */
export function useCanOpen() {
  const can = useCan();
  return useCallback(
    (href: string) => {
      const needs = venuePageAt(href)?.needs;
      return !needs || can(...needs);
    },
    [can],
  );
}
