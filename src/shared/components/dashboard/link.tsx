"use client";

import Link from "next/link";
import {
  createContext,
  useContext,
  type ComponentProps,
  type ReactNode,
} from "react";

export type DashLinkProps = Omit<ComponentProps<typeof Link>, "href"> & {
  href: string;
};

/** Returns true to stop a navigation, e.g. to ask about unsaved edits first. */
type NavigationGuard = (href: string) => boolean;

const GuardContext = createContext<NavigationGuard | null>(null);

/**
 * Lets a dashboard check every link in the shared components before it
 * navigates, as the venue dashboard does when a page has unsaved edits.
 */
export function DashLinkProvider({
  guard,
  children,
}: {
  guard: NavigationGuard;
  children: ReactNode;
}) {
  return (
    <GuardContext.Provider value={guard}>{children}</GuardContext.Provider>
  );
}

/** The link inside dashboard components: next/link, checked by the guard. */
export function DashLink({ href, onClick, ...props }: DashLinkProps) {
  const guard = useContext(GuardContext);
  return (
    <Link
      href={href}
      onClick={(event) => {
        onClick?.(event);
        if (guard?.(href)) event.preventDefault();
      }}
      {...props}
    />
  );
}
