"use client";

import { useCallback } from "react";

import type { PermissionAction } from "@/shared/types/permissions";

import type { AdminSection } from "../content";
import { useAdmin } from "./admin-gate";

/**
 * `can("venues", "edit")`: whether the person's role allows it. Hide what it
 * doesn't; the API refuses it anyway.
 */
export function useCan() {
  const { permissions } = useAdmin();
  return useCallback(
    (module: string, action: PermissionAction) =>
      permissions.includes(`${module}.${action}`),
    [permissions],
  );
}

/** System management is not a tick: only the Admin role has it. */
export const useManagesSystem = () => useAdmin().role === "admin";

/** Whether the person can open a section's pages. */
export function useCanOpen() {
  const can = useCan();
  const managesSystem = useManagesSystem();
  return ({ module }: Pick<AdminSection, "module">) =>
    module === null ? managesSystem : can(module, "view");
}
