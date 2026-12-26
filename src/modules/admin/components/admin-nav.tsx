"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/shared/lib/cn";

import { adminContent, adminSectionAt, adminSections } from "../content";
import { SectionIcon } from "./section-icon";
import { useCanOpen } from "./use-can";

const subscribeNever = () => () => {};

/**
 * Links to the sections this person can view. The active one is marked only after hydration: behind
 * the host rewrite, the server and browser see different paths.
 */
export function AdminNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const canOpen = useCanOpen();
  const hydrated = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
  const active = hydrated ? adminSectionAt(pathname)?.key : null;
  const sections = adminSections.filter(canOpen);

  return (
    <nav aria-label={adminContent.nav}>
      <ul className="grid gap-1">
        {sections.map((section) => {
          const current = section.key === active;
          return (
            <li key={section.key}>
              <Link
                href={section.href}
                aria-current={current ? "page" : undefined}
                onClick={onNavigate}
                className={cn(
                  "flex min-h-11 items-center gap-3 rounded-xl px-3 text-[.9375rem] font-normal transition-colors duration-150",
                  current
                    ? "bg-card text-foreground shadow-[inset_0_0_0_1px_var(--line)]"
                    : "text-muted hover:bg-block/60 hover:text-foreground",
                )}
              >
                <SectionIcon section={section.key} className="size-5" />
                {section.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
