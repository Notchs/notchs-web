import type { ReactNode } from "react";

import { cn } from "@/shared/lib/cn";

import { adminContent } from "../content";
import { Panel } from "./admin-ui";

/** One card of a venue's page. */
export function VenueCard({
  title,
  className,
  children,
}: {
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Panel className={cn("grid content-start gap-4 p-5", className)}>
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </Panel>
  );
}

export function Facts({ children }: { children: ReactNode }) {
  return (
    <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">{children}</dl>
  );
}

/** A label and its value; a missing value shows a dash. */
export function Fact({
  label,
  wide,
  children,
}: {
  label: string;
  /** Across both columns, for long text. */
  wide?: boolean;
  children: ReactNode;
}) {
  const missing =
    children === null || children === undefined || children === "";
  return (
    <div className={cn("min-w-0", wide && "sm:col-span-2")}>
      <dt className="text-muted">{label}</dt>
      <dd className="[overflow-wrap:anywhere] whitespace-pre-line">
        {missing ? adminContent.emptyValue : children}
      </dd>
    </div>
  );
}
