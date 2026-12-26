"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/shared/components/ui/button";

import { adminContent } from "../content";
import { adminApi, type AdminAccount, type AdminRole } from "../lib/api";
import { useAdminQuery } from "../lib/use-admin-query";
import { useAdmin } from "./admin-gate";
import { LoadState, Panel, Pill, Table, Td, formatDateTime } from "./admin-ui";
import { SystemPage } from "./system-page";
import { useAdminAction } from "./use-admin-action";

const copy = adminContent.team;
const fieldStyles =
  "min-h-10 rounded-xl border border-line bg-background px-3 text-sm";

const load = () => Promise.all([adminApi.admins(), adminApi.roles()]);

/** The team's admin accounts: add people, change roles, turn them off. */
export function AdminTeam() {
  const myId = useAdmin().id;
  const { data, error, refresh } = useAdminQuery(load);
  const [accounts, roles] = data ?? [];

  return (
    <SystemPage section="team">
      <div className="grid gap-6">
        <AddAdmin roles={roles ?? []} onAdded={refresh} />
        {!accounts || !roles ? (
          <LoadState error={error} onRetry={refresh} />
        ) : (
          <Table head={copy.head} empty={accounts.length === 0}>
            {accounts.map((account) => (
              <AccountRow
                key={account.id}
                account={account}
                roles={roles}
                isMe={account.id === myId}
                onChanged={refresh}
              />
            ))}
          </Table>
        )}
      </div>
    </SystemPage>
  );
}

function AddAdmin({
  roles,
  onAdded,
}: {
  roles: AdminRole[];
  onAdded: () => void;
}) {
  const action = useAdminAction();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const added = email.trim();
    const done = await action.run(
      () => adminApi.addAdmin(name.trim(), added, role),
      onAdded,
    );
    if (done) {
      setNotice(copy.added(added));
      setName("");
      setEmail("");
      setRole("");
    }
  }

  return (
    <Panel className="p-5">
      <form onSubmit={submit} className="grid gap-4">
        <h2 className="font-display text-lg font-extrabold">{copy.addTitle}</h2>
        <div className="grid gap-3 sm:grid-cols-[1fr_1.4fr_auto]">
          <label className="grid gap-1 text-sm">
            <span className="text-muted">{copy.name}</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              minLength={2}
              maxLength={60}
              className={fieldStyles}
            />
          </label>
          <label className="grid gap-1 text-sm">
            <span className="text-muted">{copy.email}</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              maxLength={120}
              autoComplete="off"
              className={fieldStyles}
            />
          </label>
          <label className="grid gap-1 text-sm">
            <span className="text-muted">{copy.role}</span>
            {/* No role is picked for them: each one opens different things. */}
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              required
              className={fieldStyles}
            >
              <option value="">{copy.chooseRole}</option>
              <RoleOptions roles={roles} />
            </select>
          </label>
        </div>
        <Button
          size="sm"
          type="submit"
          variant="dark"
          disabled={action.busy}
          className="justify-self-start"
        >
          {copy.add}
        </Button>
        {(action.message ?? notice) && (
          <p role="alert" className="text-sm font-semibold">
            {action.message ?? notice}
          </p>
        )}
      </form>
    </Panel>
  );
}

function RoleOptions({ roles }: { roles: AdminRole[] }) {
  return roles.map((role) => (
    <option key={role.admin_role_code} value={role.admin_role_code}>
      {role.name}
    </option>
  ));
}

function AccountRow({
  account,
  roles,
  isMe,
  onChanged,
}: {
  account: AdminAccount;
  roles: AdminRole[];
  isMe: boolean;
  onChanged: () => void;
}) {
  const action = useAdminAction();
  const [notice, setNotice] = useState<string | null>(null);
  const code = account.admin_user_code;

  const setRole = (roleCode: string) =>
    void action.run(
      () => adminApi.updateAdmin(code, { role_code: roleCode }),
      onChanged,
    );
  const toggle = () => {
    if (account.is_active && !window.confirm(copy.confirmOff(account.name)))
      return;
    void action.run(
      () => adminApi.updateAdmin(code, { is_active: !account.is_active }),
      onChanged,
    );
  };
  const sendLink = async () => {
    if (await action.run(() => adminApi.sendAdminLink(code)))
      setNotice(copy.linkSent);
  };

  return (
    <tr>
      <Td>
        <b>{account.name}</b>
        {isMe && <span className="text-muted"> · {copy.you}</span>}
      </Td>
      <Td className="break-all">{account.email}</Td>
      <Td>
        {isMe ? (
          account.role_name
        ) : (
          <select
            aria-label={`${copy.role}: ${account.name}`}
            value={account.role_code}
            disabled={action.busy}
            onChange={(e) => setRole(e.target.value)}
            className={fieldStyles}
          >
            <RoleOptions roles={roles} />
          </select>
        )}
      </Td>
      <Td>
        <div className="grid justify-items-start gap-1">
          <Pill tone={account.is_active ? "good" : "warn"}>
            {account.is_active ? copy.active : copy.off}
          </Pill>
          {!account.has_password && (
            <span className="text-xs text-muted">{copy.noPassword}</span>
          )}
        </div>
      </Td>
      <Td>{formatDateTime(account.last_login_at)}</Td>
      <Td>
        {!isMe && (
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant={account.is_active ? "danger" : "ghost"}
              disabled={action.busy}
              onClick={toggle}
            >
              {account.is_active ? copy.turnOff : copy.turnOn}
            </Button>
            {account.is_active && (
              <Button size="sm" disabled={action.busy} onClick={sendLink}>
                {copy.sendLink}
              </Button>
            )}
          </div>
        )}
        {(action.message ?? notice) && (
          <p role="alert" className="mt-1 text-xs font-semibold">
            {action.message ?? notice}
          </p>
        )}
      </Td>
    </tr>
  );
}
