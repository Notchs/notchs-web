"use client";

import Link from "next/link";

import { adminContent } from "../content";
import { auditLogHref } from "../lib/audit-log";
import { useCan } from "./use-can";

/** Opens the audit log for one record, for people who can view the log. */
export function HistoryLink({ about }: { about: string }) {
  if (!useCan()("audit_log", "view")) return null;
  return (
    <Link
      href={auditLogHref({ about })}
      prefetch={false}
      aria-label={adminContent.auditLog.historyOf(about)}
      className="text-xs font-semibold underline underline-offset-2"
    >
      {adminContent.auditLog.history}
    </Link>
  );
}
