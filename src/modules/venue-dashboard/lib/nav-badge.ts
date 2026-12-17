import { venueRoutes } from "@/config/routes";

import { content } from "../content";
import type { VenueAccount } from "../types";

/** The small label beside a menu item: a code waiting, a new card, trial days. */
export function navBadge(
  href: string,
  account: VenueAccount | undefined,
): { text: string; label?: string; loud: boolean } | null {
  if (!account) return null;
  const { badges } = content.shell;
  if (href === venueRoutes.billing) {
    if (!account.active) return { text: badges.off, loud: true };
    return account.trial
      ? { text: badges.days(account.trial.daysLeft), loud: true }
      : null;
  }
  if (!account.active) return null;
  if (href === venueRoutes.verify && account.waitingCodes > 0) {
    return {
      text: badges.waiting(account.waitingCodes),
      label: badges.waitingLabel(account.waitingCodes),
      loud: true,
    };
  }
  if (href === venueRoutes.notchCard && account.hasNewCard) {
    return { text: badges.fresh, loud: false };
  }
  return null;
}
