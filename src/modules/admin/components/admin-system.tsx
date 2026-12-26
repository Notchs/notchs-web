"use client";

import { useState } from "react";

import { BusyLabel } from "@/shared/components/ui/notch-loader";
import { ApiError } from "@/shared/lib/api-client";
import { Button } from "@/shared/components/ui/button";

import { adminContent } from "../content";
import { adminApi, type SystemStatus } from "../lib/api";
import { useAdminQuery } from "../lib/use-admin-query";
import { LoadState, Panel, Pill } from "./admin-ui";
import { SystemPage } from "./system-page";

const copy = adminContent.system;

function Row({
  label,
  state,
  ok,
  notes,
}: {
  label: string;
  state: string;
  ok: boolean;
  notes?: (string | false)[];
}) {
  const shown = (notes ?? []).filter(Boolean);
  return (
    <div className="grid gap-1 border-t border-line py-3 first:border-t-0 sm:grid-cols-[11rem_1fr]">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="grid justify-items-start gap-1 text-sm">
        <Pill tone={ok ? "good" : "warn"}>{state}</Pill>
        {shown.map((note) => (
          <span key={String(note)} className="text-muted">
            {note}
          </span>
        ))}
      </dd>
    </div>
  );
}

/**
 * System status: whether email, WhatsApp and the bot check are really switched
 * on, and a test email.
 */
export function AdminSystem() {
  const { data, error, refresh } = useAdminQuery(adminApi.system);
  return (
    <SystemPage section="system">
      {data ? (
        <Services data={data} />
      ) : (
        <LoadState error={error} onRetry={refresh} />
      )}
    </SystemPage>
  );
}

function Services({ data }: { data: SystemStatus }) {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  async function testEmail() {
    if (busy) return;
    setBusy(true);
    setResult(null);
    try {
      setResult(await adminApi.sendTestEmail());
    } catch (error) {
      // The email provider's own reason (e.g. the domain isn't verified).
      setResult(
        error instanceof ApiError ? error.message : adminContent.actionFailed,
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <Panel className="grid gap-3 p-5">
      <h2 className="font-display text-lg font-extrabold">{copy.title}</h2>
      <p className="text-sm text-muted">{copy.intro}</p>
      <dl>
        <Row
          label={copy.email}
          state={copy.emailState[data.email]}
          ok={data.email === "sending"}
          notes={[
            copy.from(data.email_from),
            data.email !== "sending" && copy.emailFix,
          ]}
        />
        <Row
          label={copy.whatsapp}
          state={copy.whatsappState[data.whatsapp]}
          ok={
            data.whatsapp === "sending" &&
            data.whatsapp_webhook_ready &&
            data.whatsapp_number_set
          }
          notes={[
            data.whatsapp !== "sending" && copy.whatsappFix,
            !data.whatsapp_webhook_ready && copy.webhookMissing,
            !data.whatsapp_number_set && copy.numberMissing,
          ]}
        />
        <Row
          label={copy.botCheck}
          state={copy.botState[data.captcha_status]}
          ok={data.captcha_status === "on"}
          notes={[data.captcha_status === "not_configured" && copy.botFix]}
        />
        <Row
          label={copy.links}
          state={hostOf(data.customer_app_url)}
          ok={!isLocal(data)}
          notes={[data.venue_app_url, data.admin_app_url]}
        />
      </dl>
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm" variant="dark" disabled={busy} onClick={testEmail}>
          {busy ? <BusyLabel>{copy.testing}</BusyLabel> : copy.testEmail}
        </Button>
        <span className="text-xs text-muted">
          {copy.environment(data.environment, data.version)}
        </span>
      </div>
      {result && (
        <p role="status" className="text-sm font-semibold break-words">
          {result}
        </p>
      )}
    </Panel>
  );
}

const hostOf = (url: string) => url.replace(/^https?:\/\//, "");

/** Links that only work on someone's own computer. */
const isLocal = (status: SystemStatus) =>
  [status.customer_app_url, status.venue_app_url, status.admin_app_url].some(
    (url) => url.includes("localhost"),
  );
