"use client";

import { useRouter, useSearchParams } from "next/navigation";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useState,
  type FormEvent,
  type MouseEvent,
} from "react";
import Link from "next/link";

import { adminRoutes } from "@/config/routes";
import { ChevronDownIcon } from "@/shared/components/icons";
import { ApiError } from "@/shared/lib/api-client";
import { cn } from "@/shared/lib/cn";

import { adminContent, adminSectionByKey } from "../content";
import { adminApi, type AuditLogEntry } from "../lib/api";
import {
  auditLogHref,
  cleanReference,
  isLinkable,
  isReference,
  readAddress,
  readableKey,
  readableValue,
  shownRange,
  toApiQuery,
  todayInIndia,
  type AuditFilters,
} from "../lib/audit-log";
import { useAdminQuery } from "../lib/use-admin-query";
import { useAdmin } from "./admin-gate";
import { AdminPageHeader } from "./admin-page-header";
import {
  AdminButton,
  LoadState,
  Pager,
  Pill,
  SearchBox,
  SelectBox,
  Table,
  Td,
  formatDateTime,
} from "./admin-ui";

const copy = adminContent.auditLog;

/** Who did what, newest first. Read-only, and for admins only. */
export function AdminAuditLog() {
  const { label, description } = adminSectionByKey("auditLog");
  const canView = useAdmin().role === "admin";
  return (
    <>
      <AdminPageHeader title={label} description={description} />
      {canView ? <AuditLog /> : <NoAccess />}
    </>
  );
}

function NoAccess() {
  return <p className="py-4 text-center text-muted">{copy.adminsOnly}</p>;
}

function AuditLog() {
  const router = useRouter();
  const [today] = useState(todayInIndia);
  // The address holds the filters, so a view can be shared and Back works.
  const search = useSearchParams().toString();
  const { filters, page } = useMemo(
    () => readAddress(new URLSearchParams(search)),
    [search],
  );
  const fetcher = useCallback(
    () => adminApi.auditLogs(toApiQuery(filters, page, today)),
    [filters, page, today],
  );
  const { data, error, refresh } = useAdminQuery(fetcher);

  const status = error instanceof ApiError ? error.status : null;
  const loggedOut = status === 401;
  useEffect(() => {
    if (loggedOut) router.replace(adminRoutes.login);
  }, [loggedOut, router]);

  if (status === 403) return <NoAccess />;

  const apply = (next: AuditFilters) => {
    const href = auditLogHref(next);
    if (href === auditLogHref(filters, page)) refresh();
    else router.push(href, { scroll: false });
  };
  const rangeInvalid =
    error instanceof ApiError && error.code === "audit.range_invalid";

  return (
    <>
      <FilterBar filters={filters} today={today} onApply={apply} />
      {rangeInvalid ? (
        <p role="alert" className="py-10 text-center font-semibold">
          {copy.rangeInvalid}
        </p>
      ) : !data ? (
        <LoadState error={loggedOut ? null : error} onRetry={refresh} />
      ) : (
        <>
          {data.items.length === 0 ? (
            <p className="py-10 text-center text-muted">{copy.empty}</p>
          ) : (
            <Table head={copy.columns}>
              {data.items.map((entry, index) => (
                <EntryRow
                  key={`${entry.at} ${entry.action} ${index}`}
                  entry={entry}
                  filters={filters}
                />
              ))}
            </Table>
          )}
          {data.total > 0 && (
            <Pager
              page={data.page}
              pages={data.pages}
              total={data.total}
              onPage={(next) =>
                router.push(auditLogHref(filters, next), { scroll: false })
              }
            />
          )}
        </>
      )}
    </>
  );
}

/** Dropdowns apply straight away; dates and text apply with the button or Enter. */
function FilterBar({
  filters,
  today,
  onApply,
}: {
  filters: AuditFilters;
  today: string;
  onApply: (filters: AuditFilters) => void;
}) {
  const toDraft = (from: AuditFilters) => ({
    ...from,
    ...shownRange(from, today),
  });
  const [draft, setDraft] = useState(() => toDraft(filters));
  const [message, setMessage] = useState<string | null>(null);

  // Back, or a clicked code, changed the address: show its filters.
  const [shown, setShown] = useState(filters);
  if (shown !== filters) {
    setShown(filters);
    setDraft(toDraft(filters));
    setMessage(null);
  }

  const apply = (next: AuditFilters) => {
    setDraft(next);
    const actor = cleanReference(next.actor);
    const about = cleanReference(next.about);
    if (actor && !isReference(actor)) return setMessage(copy.actorInvalid);
    if (about && !isReference(about)) return setMessage(copy.aboutInvalid);
    setMessage(null);

    // The default range stays out of the address, so it moves with the days.
    const until = next.until === today ? "" : next.until;
    const usual = shownRange({ since: "", until }, today);
    const since = next.since === usual.since ? "" : next.since;
    const applied = { ...next, since, until, actor, about };
    setDraft(toDraft(applied));
    onApply(applied);
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    apply(draft);
  };

  return (
    <form onSubmit={submit} noValidate className="mb-4 grid gap-3">
      <div className="flex flex-wrap items-end gap-3">
        <DateBox
          label={copy.since}
          value={draft.since}
          onChange={(since) => setDraft({ ...draft, since })}
        />
        <DateBox
          label={copy.until}
          value={draft.until}
          onChange={(until) => setDraft({ ...draft, until })}
        />
        <SelectBox
          label={copy.actorType}
          value={draft.actor_type}
          options={copy.actorOptions}
          onChange={(actor_type) => apply({ ...draft, actor_type })}
        />
        <SearchBox
          label={copy.actor}
          value={draft.actor}
          onChange={(actor) => setDraft({ ...draft, actor })}
        />
        <SearchBox
          label={copy.about}
          value={draft.about}
          onChange={(about) => setDraft({ ...draft, about })}
        />
        <SelectBox
          label={copy.action}
          value={draft.action}
          options={copy.actionOptions}
          onChange={(action) => apply({ ...draft, action })}
        />
        <AdminButton type="submit" tone="dark">
          {copy.apply}
        </AdminButton>
      </div>
      {message && (
        <p role="alert" className="text-sm font-semibold">
          {message}
        </p>
      )}
    </form>
  );
}

function DateBox({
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
        type="date"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-10 rounded-xl border border-line bg-background px-3"
      />
    </label>
  );
}

function EntryRow({
  entry,
  filters,
}: {
  entry: AuditLogEntry;
  filters: AuditFilters;
}) {
  const [open, setOpen] = useState(false);
  const detailsId = useId();
  const { actor } = entry;
  const label = copy.actionLabel[entry.action] ?? entry.action;

  // Also hears the arrow button (and so the keyboard); the codes are links.
  const toggle = (event: MouseEvent<HTMLElement>) => {
    if (event.target instanceof Element && event.target.closest("a")) return;
    setOpen(!open);
  };

  return (
    <>
      <tr onClick={toggle} className="cursor-pointer hover:bg-block/60">
        <Td className="whitespace-nowrap">{formatDateTime(entry.at)}</Td>
        <Td>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            {actor.name && <b>{actor.name}</b>}
            {actor.ref && (
              <Reference
                value={actor.ref}
                href={auditLogHref({ ...filters, actor: actor.ref })}
              />
            )}
            {!actor.name && !actor.ref && (
              <span>{copy.unnamed[actor.type] ?? adminContent.emptyValue}</span>
            )}
            <Pill>{copy.actorTag[actor.type] ?? actor.type}</Pill>
          </div>
        </Td>
        <Td>{label}</Td>
        <Td>
          {entry.entity_ref ? (
            <Reference
              value={entry.entity_ref}
              href={auditLogHref({ ...filters, about: entry.entity_ref })}
            />
          ) : (
            adminContent.emptyValue
          )}
        </Td>
        <Td className="text-right">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={open ? detailsId : undefined}
            aria-label={copy.detailsOf(label)}
            className="inline-grid size-10 cursor-pointer place-items-center rounded-full hover:bg-block"
          >
            <ChevronDownIcon
              className={cn(
                "size-4 transition-transform motion-reduce:transition-none",
                open && "rotate-180",
              )}
            />
          </button>
        </Td>
      </tr>
      {open && (
        <tr id={detailsId}>
          <Td colSpan={copy.columns.length} className="bg-block/40">
            <div className="grid grid-cols-2 gap-6">
              <Values title={copy.before} values={entry.before} />
              <Values title={copy.after} values={entry.after} />
            </div>
            <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2 border-t border-line pt-3">
              <Pair label={copy.ip} value={readableValue(entry.ip_address)} />
              <Pair
                label={copy.requestId}
                value={readableValue(entry.request_id)}
              />
            </dl>
          </Td>
        </tr>
      )}
    </>
  );
}

/** A code or @handle; a click shows only its entries. */
function Reference({ value, href }: { value: string; href: string }) {
  if (!isLinkable(value))
    return <span className="font-mono text-xs break-all">{value}</span>;
  return (
    <Link
      href={href}
      prefetch={false}
      scroll={false}
      className="font-mono text-xs underline underline-offset-2"
    >
      {value}
    </Link>
  );
}

function Values({
  title,
  values,
}: {
  title: string;
  values: Record<string, unknown> | null;
}) {
  const pairs = Object.entries(values ?? {});
  return (
    <div className="min-w-0">
      <h2 className="mb-2 text-xs font-semibold text-muted uppercase">
        {title}
      </h2>
      {pairs.length === 0 ? (
        <p>{adminContent.emptyValue}</p>
      ) : (
        <dl className="grid gap-1">
          {pairs.map(([key, value]) => (
            <Pair
              key={key}
              label={readableKey(key)}
              value={readableValue(value)}
            />
          ))}
        </dl>
      )}
    </div>
  );
}

function Pair({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="inline text-muted">{label}: </dt>
      <dd className="inline [overflow-wrap:anywhere]">{value}</dd>
    </div>
  );
}
