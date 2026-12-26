"use client";

import { useMemo, useState } from "react";

import { useToast } from "@/shared/components/dashboard/toast";
import { ApiError } from "@/shared/lib/api-client";
import type { PermissionAction } from "@/shared/types/permissions";
import { Button } from "@/shared/components/ui/button";

import { adminContent } from "../content";
import {
  adminApi,
  type AdminRole,
  type PermissionModule,
  type VenueRole,
} from "../lib/api";
import { sameTicks, tickKey, toggleTick } from "../lib/role-ticks";
import { useAdminQuery } from "../lib/use-admin-query";
import { useUnsavedWarning } from "../lib/use-unsaved-warning";
import { LoadState, Panel } from "./admin-ui";
import { SystemPage } from "./system-page";
import { useAdminAction } from "./use-admin-action";

const copy = adminContent.roles;

/** A role of either group, as the editor needs it. */
type EditorRole = {
  /** Unique across both groups. */
  id: string;
  name: string;
  /** "3 people" or "42 venues". */
  members: string;
  description: string | null;
  isLocked: boolean;
  permissions: string[];
  /** Saves the full list of ticks; resolves to the role as saved. */
  save: (permissions: string[]) => Promise<EditorRole>;
};

type RoleGroup = {
  label: string;
  modules: PermissionModule[];
  roles: EditorRole[];
  /** Under the dropdown. */
  hint?: string;
  /** Asked before saving. */
  confirm?: string;
  saved: string;
};

const teamRole = (role: AdminRole): EditorRole => ({
  id: `team:${role.admin_role_code}`,
  name: role.name,
  members: copy.people(role.member_count),
  description: role.description,
  isLocked: role.is_locked,
  permissions: role.permissions,
  save: async (permissions) =>
    teamRole(
      await adminApi.saveRolePermissions(role.admin_role_code, permissions),
    ),
});

const venueRole = (role: VenueRole): EditorRole => ({
  id: `venue:${role.role}`,
  name: role.name,
  members: copy.venues(role.member_count),
  description: null,
  isLocked: false,
  permissions: role.permissions,
  save: async (permissions) =>
    venueRole(await adminApi.saveVenueRolePermissions(role.role, permissions)),
});

async function load(): Promise<RoleGroup[]> {
  const [modules, roles, venueModules, venueRoles] = await Promise.all([
    adminApi.permissions(),
    adminApi.roles(),
    adminApi.venuePermissions(),
    adminApi.venueRoles(),
  ]);
  return [
    {
      label: copy.teamGroup,
      modules,
      roles: roles.map(teamRole),
      hint: copy.needNew,
      saved: copy.saved,
    },
    {
      label: copy.venueGroup,
      modules: venueModules,
      roles: venueRoles.map(venueRole),
      confirm: copy.confirmVenues,
      saved: copy.savedVenues,
    },
  ];
}

/** What each role can see and do. Roles themselves are made by a developer. */
export function AdminRoles() {
  const { data, error, refresh, setData } = useAdminQuery(load);
  return (
    <SystemPage section="roles">
      {data ? (
        <RolesEditor
          groups={data}
          onSaved={(saved) =>
            setData(
              data.map((group) => ({
                ...group,
                roles: group.roles.map((role) =>
                  role.id === saved.id ? saved : role,
                ),
              })),
            )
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
  groups,
  onSaved,
  onRoleGone,
}: {
  groups: RoleGroup[];
  onSaved: (role: EditorRole) => void;
  onRoleGone: () => void;
}) {
  const [chosen, setChosen] = useState<string | null>(null);
  /** The ticks as changed here; null while nothing has been pressed. */
  const [draft, setDraft] = useState<ReadonlySet<string> | null>(null);
  const [saving, setSaving] = useState(false);
  const roles = groups.flatMap((group) => group.roles);
  const role =
    roles.find(({ id }) => id === chosen) ??
    roles.find(({ isLocked }) => !isLocked) ??
    roles[0];
  const group = groups.find((option) => option.roles.includes(role));
  const unsaved =
    draft !== null && role !== undefined && !sameTicks(draft, role.permissions);
  useUnsavedWarning(unsaved, copy.leave);

  if (!group) {
    return <p className="py-10 text-center text-muted">{adminContent.empty}</p>;
  }

  const choose = (id: string) => {
    if (saving || (unsaved && !window.confirm(copy.leave))) return;
    setChosen(id);
    setDraft(null);
  };

  return (
    <div className="grid gap-6">
      <div className="grid justify-items-start gap-2">
        <label className="grid gap-1 text-sm">
          <span className="text-muted">{copy.role}</span>
          <select
            value={role.id}
            onChange={(event) => choose(event.target.value)}
            className="min-h-10 rounded-xl border border-line bg-background px-3"
          >
            {groups.map(({ label, roles: options }) => (
              <optgroup key={label} label={label}>
                {options.map(({ id, name, members }) => (
                  <option key={id} value={id}>
                    {copy.option(name, members)}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        {group.hint && <p className="text-sm text-muted">{group.hint}</p>}
        {role.description && <p className="text-sm">{role.description}</p>}
      </div>
      <RoleTicks
        key={role.id}
        role={role}
        group={group}
        draft={draft}
        unsaved={unsaved}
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
  "venue_roles.permission_unknown": copy.errors.permissionUnknown,
};
const describe = (error: ApiError) => errorWords[error.code];
const GONE_CODES = ["admin_roles.not_found", "venue_roles.not_found"];

function RoleTicks({
  role,
  group,
  draft,
  unsaved,
  onDraft,
  onSaving,
  onSaved,
  onRoleGone,
}: {
  role: EditorRole;
  group: RoleGroup;
  draft: ReadonlySet<string> | null;
  unsaved: boolean;
  onDraft: (ticks: ReadonlySet<string>) => void;
  onSaving: (saving: boolean) => void;
  onSaved: (role: EditorRole) => void;
  onRoleGone: () => void;
}) {
  const toast = useToast();
  const action = useAdminAction(describe);
  const saved = useMemo(() => new Set(role.permissions), [role.permissions]);
  const ticks = draft ?? saved;

  const save = async () => {
    if (group.confirm && !window.confirm(group.confirm)) return;
    // Always-on rows aren't ticks: they are never sent.
    const alwaysOn = new Set(
      group.modules
        .filter((module) => module.always_on)
        .flatMap(({ module, actions }) =>
          actions.map((option) => tickKey(module, option.action)),
        ),
    );
    const permissions = [...ticks].filter((key) => !alwaysOn.has(key));
    onSaving(true);
    await action.run(async () => {
      try {
        onSaved(await role.save(permissions));
        toast(group.saved);
      } catch (error) {
        if (!(error instanceof ApiError) || !GONE_CODES.includes(error.code))
          throw error;
        toast(copy.errors.notFound, "alert");
        onRoleGone();
      }
    });
    onSaving(false);
  };

  return (
    <div className="grid gap-4">
      {role.isLocked && <p className="font-semibold">{copy.locked}</p>}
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
            {group.modules.map((module) => {
              const isFixed = role.isLocked || module.always_on;
              return (
                <tr key={module.module}>
                  <th scope="row" className="px-3 font-semibold sm:px-4">
                    {module.label}
                    {module.always_on && (
                      <span className="block pb-2 text-xs font-normal text-muted">
                        {copy.alwaysOn}
                      </span>
                    )}
                  </th>
                  {copy.actions.map(({ action: name, label }) => (
                    <td key={name} className="px-1 text-center sm:px-4">
                      <TickBox
                        name={copy.box(module.label, label)}
                        description={descriptionOf(module, name)}
                        checked={
                          isFixed || ticks.has(tickKey(module.module, name))
                        }
                        disabled={isFixed || action.busy}
                        onChange={() =>
                          onDraft(toggleTick(ticks, module, name))
                        }
                      />
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </Panel>
      {!role.isLocked && (
        <div className="flex flex-wrap items-center gap-3">
          <Button
            size="sm"
            variant="dark"
            disabled={!unsaved || action.busy}
            onClick={() => void save()}
          >
            {action.busy ? copy.saving : copy.save}
          </Button>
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
