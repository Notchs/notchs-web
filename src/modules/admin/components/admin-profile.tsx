"use client";

import { adminContent } from "../content";
import { AdminAvatar } from "./admin-avatar";
import { useAdmin } from "./admin-gate";
import { AdminPageHeader } from "./admin-page-header";
import { ChangeMyPassword } from "./change-my-password";
import { AdminThemeSwitch } from "./admin-theme";
import { Panel } from "./admin-ui";

const copy = adminContent.profile;

/** The logged-in admin's own details, password and theme. Opened from the top right menu. */
export function AdminProfile() {
  const me = useAdmin();
  const facts = [
    { label: copy.name, value: me.name },
    { label: copy.email, value: me.email },
    { label: copy.role, value: me.role_name },
  ];
  return (
    <>
      <AdminPageHeader title={copy.title} description={copy.description} />
      <div className="grid max-w-2xl gap-6">
        <Panel className="flex flex-wrap items-start gap-5 p-5">
          <AdminAvatar name={me.name} className="size-16 text-xl" />
          <dl className="grid min-w-0 flex-1 basis-56 gap-4">
            {facts.map(({ label, value }) => (
              <div key={label}>
                <dt className="text-sm text-muted">{label}</dt>
                <dd className="font-semibold [overflow-wrap:anywhere]">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </Panel>
        <Panel className="grid gap-4 p-5">
          <div>
            <h2 className="font-display text-lg font-extrabold">
              {adminContent.theme.label}
            </h2>
            <p className="mt-1 text-sm text-muted">{adminContent.theme.help}</p>
          </div>
          <div className="max-w-sm">
            <AdminThemeSwitch />
          </div>
        </Panel>
        <ChangeMyPassword />
      </div>
    </>
  );
}
