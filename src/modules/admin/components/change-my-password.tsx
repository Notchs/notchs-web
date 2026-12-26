"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/shared/components/ui/button";

import { adminContent } from "../content";
import { adminApi } from "../lib/api";
import { Panel } from "./admin-ui";
import { useAdminAction } from "./use-admin-action";

const copy = adminContent.password;
const fieldStyles =
  "min-h-10 rounded-xl border border-line bg-background px-3 text-sm";

/** Every admin can change their own password. */
export function ChangeMyPassword() {
  const action = useAdminAction();
  const [done, setDone] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setDone(false);
    const changed = await action.run(() =>
      adminApi.changePassword(
        String(data.get("current")),
        String(data.get("next")),
      ),
    );
    if (changed) {
      setDone(true);
      form.reset();
    }
  }

  return (
    <Panel className="p-5">
      <form onSubmit={submit} className="grid gap-4">
        <h2 className="font-display text-lg font-extrabold">{copy.title}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm">
            <span className="text-muted">{copy.current}</span>
            <input
              name="current"
              type="password"
              autoComplete="current-password"
              required
              maxLength={128}
              className={fieldStyles}
            />
          </label>
          <label className="grid gap-1 text-sm">
            <span className="text-muted">{copy.next}</span>
            <input
              name="next"
              type="password"
              autoComplete="new-password"
              required
              minLength={10}
              maxLength={128}
              className={fieldStyles}
            />
          </label>
        </div>
        <Button
          size="sm"
          type="submit"
          variant="dark"
          disabled={action.busy}
          className="justify-self-start"
        >
          {copy.save}
        </Button>
        {(action.message ?? (done && copy.done)) && (
          <p role="alert" className="text-sm font-semibold">
            {action.message ?? copy.done}
          </p>
        )}
      </form>
    </Panel>
  );
}
