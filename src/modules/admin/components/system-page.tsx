import type { ReactNode } from "react";
import Link from "next/link";

import { cn } from "@/shared/lib/cn";

import {
  adminContent,
  adminSectionByKey,
  systemSections,
  type SystemSectionKey,
} from "../content";
import { AdminPageHeader } from "./admin-page-header";

/** The frame of the System management pages: title, and links between them. */
export function SystemPage({
  section,
  children,
}: {
  section: SystemSectionKey;
  children: ReactNode;
}) {
  const { label, description } = adminSectionByKey(section);
  return (
    <>
      <nav
        aria-label={adminContent.profile.system}
        className="mb-6 flex flex-wrap gap-1 border-b border-line pb-3"
      >
        {systemSections.map(({ key, label: name, href }) => (
          <Link
            key={key}
            href={href}
            aria-current={key === section ? "page" : undefined}
            className={cn(
              "inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold",
              key === section
                ? "bg-card text-foreground shadow-[inset_0_0_0_1px_var(--line)]"
                : "text-muted hover:bg-block/60 hover:text-foreground",
            )}
          >
            {name}
          </Link>
        ))}
      </nav>
      <AdminPageHeader title={label} description={description} />
      {children}
    </>
  );
}
