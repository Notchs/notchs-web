"use client";

import type { ReactNode } from "react";

import { cn } from "@/shared/lib/cn";
import { Button } from "@/shared/components/ui/button";

import { adminContent } from "../content";
import { isRefused } from "../lib/api";

export function Panel({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("rounded-2xl border border-line bg-card", className)}>
      {children}
    </div>
  );
}

export function Pill({
  children,
  tone = "plain",
}: {
  children: ReactNode;
  tone?: "plain" | "good" | "warn";
}) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        tone === "plain" && "bg-block text-muted",
        tone === "good" && "bg-ink text-volt",
        tone === "warn" && "bg-[#ff5b35]/15 text-unnotched",
      )}
    >
      {children}
    </span>
  );
}

/** A table that scrolls sideways on phones instead of squashing. */
export function Table({
  head,
  children,
  empty,
}: {
  head: readonly string[];
  children: ReactNode;
  empty?: boolean;
}) {
  return (
    <Panel className="overflow-x-auto">
      <table className="w-full min-w-[44rem] text-left text-sm">
        <thead className="border-b border-line text-xs text-muted uppercase">
          <tr>
            {head.map((label) => (
              <th key={label} scope="col" className="px-4 py-3 font-semibold">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">{children}</tbody>
      </table>
      {empty && (
        <p className="px-4 py-10 text-center text-muted">
          {adminContent.empty}
        </p>
      )}
    </Panel>
  );
}

export function Td({ className, ...props }: React.ComponentProps<"td">) {
  return <td className={cn("px-4 py-3 align-middle", className)} {...props} />;
}

export function Pager({
  page,
  pages,
  total,
  onPage,
}: {
  page: number;
  pages: number;
  total: number;
  onPage: (page: number) => void;
}) {
  return (
    <div className="mt-4 flex items-center justify-between gap-3 text-sm text-muted">
      <span>{adminContent.totalLabel(total)}</span>
      <span className="flex items-center gap-2">
        <Button size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          {adminContent.previous}
        </Button>
        <span className="tabular-nums">
          {page} / {Math.max(pages, 1)}
        </span>
        <Button
          size="sm"
          disabled={page >= pages}
          onClick={() => onPage(page + 1)}
        >
          {adminContent.next}
        </Button>
      </span>
    </div>
  );
}

export function LoadState({
  error,
  onRetry,
}: {
  error: unknown;
  onRetry: () => void;
}) {
  if (!error) {
    return (
      <p className="py-10 text-center text-muted">{adminContent.loading}</p>
    );
  }
  return (
    <div className="grid justify-items-center gap-3 py-10 text-center">
      <p className="font-semibold">
        {isRefused(error) ? adminContent.denied : adminContent.loadFailed}
      </p>
      <Button size="sm" onClick={onRetry}>
        {adminContent.retry}
      </Button>
    </div>
  );
}

export function SearchBox({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid gap-1 text-sm">
      <span className="text-muted">{label}</span>
      <input
        type="search"
        value={value}
        maxLength={60}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-10 rounded-xl border border-line bg-background px-3"
      />
    </label>
  );
}

export function SelectBox({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid gap-1 text-sm">
      <span className="text-muted">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-10 rounded-xl border border-line bg-background px-3"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

/** A day with its year, e.g. "3 Dec 2026". */
export const formatDate = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Kolkata",
      })
    : adminContent.emptyValue;

export const formatDateTime = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Kolkata",
      })
    : adminContent.emptyValue;
