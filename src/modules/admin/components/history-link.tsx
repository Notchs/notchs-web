"use client";

import Link from "next/link";

import { adminContent } from "../content";
import { auditLogHref } from "../lib/audit-log";
import { useAdmin } from "./admin-gate";

/** Opens the audit log for one record. Admins only: reviewers can't read it. */
export function HistoryLink({ about }: { about: string }) {
  if (useAdmin().role !== "admin") return null;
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
