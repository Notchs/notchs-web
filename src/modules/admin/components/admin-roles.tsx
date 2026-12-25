"use client";

import { useMemo, useState } from "react";

import { useToast } from "@/shared/components/dashboard/toast";
import { ApiError } from "@/shared/lib/api-client";

import { adminContent } from "../content";
import {
  adminApi,
  type AdminRole,
  type PermissionAction,
  type PermissionModule,
} from "../lib/api";
import { sameTicks, tickKey, toggleTick } from "../lib/role-ticks";
import { useAdminQuery } from "../lib/use-admin-query";
import { useUnsavedWarning } from "../lib/use-unsaved-warning";
import { AdminButton, LoadState, Panel, SelectBox } from "./admin-ui";
import { SystemPage } from "./system-page";
import { useAdminAction } from "./use-admin-action";

const copy = adminContent.roles;

const load = () => Promise.all([adminApi.permissions(), adminApi.roles()]);

/** Which role can see and do what. Roles themselves are made by a developer. */
export function AdminRoles() {
  const { data, error, refresh, setData } = useAdminQuery(load);
  return (
    <SystemPage section="roles">
      {data ? (
        <RolesEditor
          modules={data[0]}
          roles={data[1]}
          onSaved={(saved) =>
            setData([
              data[0],
              data[1].map((role) =>
                role.admin_role_code === saved.admin_role_code ? saved : role,
              ),
            ])
          }
          onRoleGone={refresh}
        />
      ) : (
        <LoadState error={error} onRetry={refresh} />
      )}
    </SystemPage>
  );
}

function RolesEditor({
  modules,
  roles,
  onSaved,
  onRoleGone,
}: {
  modules: PermissionModule[];
  roles: AdminRole[];
  onSaved: (role: AdminRole) => void;
  onRoleGone: () => void;
}) {
  const [chosen, setChosen] = useState<string | null>(null);
  /** The ticks as changed here; null while nothing has been pressed. */
  const [draft, setDraft] = useState<ReadonlySet<string> | null>(null);
  const [saving, setSaving] = useState(false);
  const role =
    roles.find(({ admin_role_code }) => admin_role_code === chosen) ??
    roles.find(({ is_locked }) => !is_locked) ??
    roles[0];
  const unsaved = draft !== null && role && !sameTicks(draft, role.permissions);
  useUnsavedWarning(Boolean(unsaved), copy.leave);

  if (!role) {
    return <p className="py-10 text-center text-muted">{adminContent.empty}</p>;
  }

  const choose = (code: string) => {
    if (saving || (unsaved && !window.confirm(copy.leave))) return;
    setChosen(code);
    setDraft(null);
  };

  return (
    <div className="grid gap-6">
      <div className="grid justify-items-start gap-2">
        <SelectBox
          label={copy.role}
          value={role.admin_role_code}
          options={roles.map((option) => ({
            value: option.admin_role_code,
            label: copy.option(option.name, copy.people(option.member_count)),
          }))}
          onChange={choose}
        />
        <p className="text-sm text-muted">{copy.needNew}</p>
        {role.description && <p className="text-sm">{role.description}</p>}
      </div>
      <RoleTicks
        key={role.admin_role_code}
        role={role}
        modules={modules}
        draft={draft}
        unsaved={Boolean(unsaved)}
        onDraft={setDraft}
        onSaving={setSaving}
        onSaved={(saved) => {
          setDraft(null);
          onSaved(saved);
        }}
        onRoleGone={() => {
          setChosen(null);
          setDraft(null);
          onRoleGone();
        }}
      />
    </div>
  );
}

const errorWords: Record<string, string> = {
  "admin_roles.locked": copy.errors.locked,
  "admin_roles.permission_unknown": copy.errors.permissionUnknown,
};
const describe = (error: ApiError) => errorWords[error.code];

function RoleTicks({
  role,
  modules,
  draft,
  unsaved,
  onDraft,
  onSaving,
  onSaved,
  onRoleGone,
}: {
  role: AdminRole;
  modules: PermissionModule[];
  draft: ReadonlySet<string> | null;
  unsaved: boolean;
  onDraft: (ticks: ReadonlySet<string>) => void;
  onSaving: (saving: boolean) => void;
  onSaved: (role: AdminRole) => void;
  onRoleGone: () => void;
}) {
  const toast = useToast();
  const action = useAdminAction(describe);
  const saved = useMemo(() => new Set(role.permissions), [role.permissions]);
  const ticks = draft ?? saved;

  const save = async () => {
    onSaving(true);
    await action.run(async () => {
      try {
        onSaved(
          await adminApi.saveRolePermissions(role.admin_role_code, [...ticks]),
        );
        toast(copy.saved);
      } catch (error) {
        if (
          !(error instanceof ApiError) ||
          error.code !== "admin_roles.not_found"
        )
          throw error;
        toast(copy.errors.notFound, "alert");
        onRoleGone();
      }
    });
    onSaving(false);
  };

  return (
    <div className="grid gap-4">
      {role.is_locked && <p className="font-semibold">{copy.locked}</p>}
      <Panel className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line text-xs text-muted uppercase">
            <tr>
              <th scope="col" className="px-3 py-3 font-semibold sm:px-4">
                {copy.module}
              </th>
              {copy.actions.map(({ action: name, label }) => (
                <th
                  key={name}
                  scope="col"
                  className="px-1 py-3 text-center font-semibold sm:px-4"
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {modules.map((module) => (
              <tr key={module.module}>
                <th scope="row" className="px-3 font-semibold sm:px-4">
                  {module.label}
                </th>
                {copy.actions.map(({ action: name, label }) => (
                  <td key={name} className="px-1 text-center sm:px-4">
                    <TickBox
                      name={copy.box(module.label, label)}
                      description={descriptionOf(module, name)}
                      checked={
                        role.is_locked ||
                        ticks.has(tickKey(module.module, name))
                      }
                      disabled={role.is_locked || action.busy}
                      onChange={() => onDraft(toggleTick(ticks, module, name))}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
      {!role.is_locked && (
        <div className="flex flex-wrap items-center gap-3">
          <AdminButton
            tone="dark"
            disabled={!unsaved || action.busy}
            onClick={() => void save()}
          >
            {action.busy ? copy.saving : copy.save}
          </AdminButton>
          {unsaved && !action.busy && (
            <span className="text-sm text-muted">{copy.unsaved}</span>
          )}
        </div>
      )}
      {action.message && (
        <p role="alert" className="text-sm font-semibold">
          {action.message}
        </p>
      )}
    </div>
  );
}

const descriptionOf = (
  { actions }: PermissionModule,
  action: PermissionAction,
) => actions.find((option) => option.action === action)?.description;

/** A box to tick, or a grey dash where the module has no such action. */
function TickBox({
  name,
  description,
  ...box
}: {
  name: string;
  description: string | undefined;
  checked: boolean;
  disabled: boolean;
  onChange: () => void;
}) {
  if (description === undefined) {
    return (
      <span className="text-muted">
        <span aria-hidden>{copy.none}</span>
        <span className="sr-only">{copy.notAvailable}</span>
      </span>
    );
  }
  return (
    <label
      title={description}
      className="inline-grid size-11 cursor-pointer place-items-center has-disabled:cursor-not-allowed"
    >
      <input
        type="checkbox"
        aria-label={name}
        title={description}
        className="size-5 cursor-[inherit] accent-foreground"
        {...box}
      />
    </label>
  );
}
