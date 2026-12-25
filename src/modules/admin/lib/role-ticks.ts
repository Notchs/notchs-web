import type { PermissionAction } from "@/shared/types/permissions";

import type { PermissionModule } from "./api";

/** The API's name for a tick, e.g. "venues.edit". */
export const tickKey = (module: string, action: PermissionAction) =>
  `${module}.${action}`;

/**
 * The ticks after one box is pressed. Create, edit and delete need view, so
 * they tick it too, and taking view away takes the row's others with it. The
 * API does the same.
 */
export function toggleTick(
  ticks: ReadonlySet<string>,
  { module, actions }: PermissionModule,
  action: PermissionAction,
): ReadonlySet<string> {
  const next = new Set(ticks);
  const key = tickKey(module, action);
  if (!next.has(key)) {
    next.add(key);
    if (actions.some((other) => other.action === "view"))
      next.add(tickKey(module, "view"));
  } else if (action === "view") {
    for (const other of actions) next.delete(tickKey(module, other.action));
  } else {
    next.delete(key);
  }
  return next;
}

export const sameTicks = (
  ticks: ReadonlySet<string>,
  saved: readonly string[],
) => ticks.size === saved.length && saved.every((key) => ticks.has(key));
