"use client";

import type { ReactNode } from "react";

import {
  DashLink,
  DashLinkProvider,
  type DashLinkProps,
} from "@/shared/components/dashboard/link";

import { useVenueDraft } from "../../hooks/use-venue-draft";

/** Makes every dashboard link ask first when the venue page has unpublished edits. */
export function VenueLinkGuard({ children }: { children: ReactNode }) {
  const { holdNavigation } = useVenueDraft();
  return <DashLinkProvider guard={holdNavigation}>{children}</DashLinkProvider>;
}

/** A link that asks first when the venue page has unpublished edits. */
export function GuardedLink(props: DashLinkProps) {
  return <DashLink {...props} />;
}
