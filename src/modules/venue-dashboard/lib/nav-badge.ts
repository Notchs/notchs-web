import { venueRoutes } from "@/config/routes";

import { content } from "../content";
import type { SessionResponse } from "../types";

/** The small label beside a menu item: a code waiting, a new card, trial days. */
export function navBadge(
  href: string,
  session: SessionResponse | undefined,
): { text: string; label?: string; loud: boolean } | null {
  if (!session) return null;
  const { badges } = content.shell;
  const { account, waitingCodes } = session;
  // Codes come from the API; the rest only once it can send the account.
  if (href === venueRoutes.verify && waitingCodes > 0) {
    if (account?.active === false) return null;
    return {
      text: badges.waiting(waitingCodes),
      label: badges.waitingLabel(waitingCodes),
      loud: true,
    };
  }
  if (!account) return null;
  if (href === venueRoutes.billing) {
    if (!account.active) return { text: badges.off, loud: true };
    return account.trial
      ? { text: badges.days(account.trial.daysLeft), loud: true }
      : null;
  }
  if (!account.active) return null;
  if (href === venueRoutes.notchCard && account.hasNewCard) {
    return { text: badges.fresh, loud: false };
  }
  return null;
}
