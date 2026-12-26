"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";

import { Button } from "@/shared/components/ui/button";

import { adminContent, adminSectionByKey } from "../content";
import { adminApi, type AdminCustomer } from "../lib/api";
import { useAdminQuery } from "../lib/use-admin-query";
import { AdminPageHeader } from "./admin-page-header";
import {
  LoadState,
  Pager,
  Pill,
  SearchBox,
  SelectBox,
  Table,
  Td,
  formatDateTime,
} from "./admin-ui";
import { HistoryLink } from "./history-link";
import { useAdminAction } from "./use-admin-action";
import { useCan } from "./use-can";

const copy = adminContent.customers;

/**
 * Customers by handle; only the last 4 digits of a phone number, ever. A link
 * can open a search: `?q=<handle>`.
 */
export function AdminCustomers() {
  const asked = useSearchParams().get("q") ?? "";
  return <CustomerList key={asked} opensOn={asked} />;
}

function CustomerList({ opensOn }: { opensOn: string }) {
  const { label, description } = adminSectionByKey("customers");
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [q, setQ] = useState(opensOn);
  const fetcher = useCallback(
    () =>
      adminApi.customers({
        page,
        size: 25,
        status: status || undefined,
        q: q.trim() || undefined,
      }),
    [page, status, q],
  );
  const { data, error, refresh } = useAdminQuery(fetcher);
  const action = useAdminAction();
  const canChange = useCan()("customers", "edit");

  const toggle = (customer: AdminCustomer) => {
    const next = customer.status === "active" ? "blocked" : "active";
    if (
      next === "blocked" &&
      !window.confirm(copy.confirmBlock(customer.handle))
    )
      return;
    void action.run(
      () => adminApi.setCustomerStatus(customer.handle, next),
      refresh,
    );
  };

  return (
    <>
      <AdminPageHeader title={label} description={description} />
      <div className="mb-4 flex flex-wrap gap-3">
        <SearchBox
          label={copy.search}
          value={q}
          onChange={(v) => {
            setQ(v);
            setPage(1);
          }}
        />
        <SelectBox
          label={copy.status}
          value={status}
          options={copy.statusOptions}
          onChange={(v) => {
            setStatus(v);
            setPage(1);
          }}
        />
      </div>
      {action.message && (
        <p role="alert" className="mb-3 text-sm font-semibold">
          {action.message}
        </p>
      )}
      {!data ? (
        <LoadState error={error} onRetry={refresh} />
      ) : (
        <>
          <Table head={copy.columns} empty={data.items.length === 0}>
            {data.items.map((customer) => (
              <tr key={customer.handle}>
                <Td>
                  <b className="block font-mono">{customer.handle}</b>
                  <span className="text-xs text-muted">
                    {customer.name ?? adminContent.emptyValue}
                  </span>{" "}
                  <HistoryLink about={`@${customer.handle}`} />
                </Td>
                <Td className="font-mono">{customer.phone_last_4_digits}</Td>
                <Td>{customer.city ?? adminContent.emptyValue}</Td>
                <Td className="tabular-nums">{customer.total_notchs}</Td>
                <Td>
                  {customer.founding_member_number
                    ? `#${customer.founding_member_number}`
                    : adminContent.emptyValue}
                </Td>
                <Td>
                  {formatDateTime(customer.joined_at)}
                  <span className="block text-xs text-muted">
                    {formatDateTime(customer.last_seen_at)}
                  </span>
                </Td>
                <Td>
                  <Pill tone={customer.status === "active" ? "good" : "warn"}>
                    {copy.statusLabel[customer.status]}
                  </Pill>
                </Td>
                <Td>
                  {canChange && (
                    <Button
                      size="sm"
                      variant={
                        customer.status === "active" ? "danger" : "ghost"
                      }
                      disabled={action.busy}
                      onClick={() => toggle(customer)}
                    >
                      {customer.status === "active" ? copy.block : copy.unblock}
                    </Button>
                  )}
                </Td>
              </tr>
            ))}
          </Table>
          <Pager
            page={data.page}
            pages={data.pages}
            total={data.total}
            onPage={setPage}
          />
        </>
      )}
    </>
  );
}
