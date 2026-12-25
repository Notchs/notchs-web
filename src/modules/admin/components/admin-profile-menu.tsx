"use client";

import { useCallback, useId, useRef, useState } from "react";
import Link from "next/link";

import { adminRoutes } from "@/config/routes";
import { ChevronDownIcon } from "@/shared/components/icons";
import { cn } from "@/shared/lib/cn";
import { leaveTo } from "@/shared/lib/login-return";
import { useDismiss } from "@/shared/lib/use-dismiss";

import { adminContent } from "../content";
import { adminApi } from "../lib/api";
import { AdminAvatar } from "./admin-avatar";
import { useAdmin } from "./admin-gate";
import { useAdminAction } from "./use-admin-action";
import { useManagesSystem } from "./use-can";

const copy = adminContent.profile;
const itemStyles =
  "flex min-h-11 w-full cursor-pointer items-center rounded-xl px-3 text-left text-sm font-semibold hover:bg-block disabled:cursor-not-allowed disabled:opacity-50";

/** Top right of every admin page: your profile, System management, log out. */
export function AdminProfileMenu({ onOpen }: { onOpen?: () => void }) {
  const me = useAdmin();
  const managesSystem = useManagesSystem();
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const close = useCallback(() => setOpen(false), []);
  useDismiss(container, open, close);

  const action = useAdminAction();
  const [leaving, setLeaving] = useState(false);
  const logOut = () =>
    void action.run(adminApi.logout, () => {
      setLeaving(true);
      leaveTo(adminRoutes.login);
    });
  const busy = action.busy || leaving;

  return (
    <div ref={container} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label={copy.open(me.name)}
        onClick={() => {
          if (!open) onOpen?.();
          setOpen(!open);
        }}
        className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full p-1 text-sm font-semibold hover:bg-block lg:pr-3"
      >
        <AdminAvatar name={me.name} />
        <span className="hidden max-w-48 truncate lg:block">{me.name}</span>
        <ChevronDownIcon
          className={cn(
            "hidden size-4 transition-transform motion-reduce:transition-none lg:block",
            open && "rotate-180",
          )}
        />
      </button>
      {open && (
        <div
          id={panelId}
          className="fixed top-17 right-(--gutter) z-50 w-56 animate-pop rounded-2xl border border-line bg-card p-1.5 shadow-[0_16px_40px_-16px_rgb(15_15_20/0.35)] motion-reduce:animate-none lg:absolute lg:top-[calc(100%+6px)] lg:right-0"
        >
          <Link
            href={adminRoutes.profile}
            onClick={close}
            className={itemStyles}
          >
            {copy.view}
          </Link>
          {managesSystem && (
            <Link
              href={adminRoutes.team}
              onClick={close}
              className={itemStyles}
            >
              {copy.system}
            </Link>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={logOut}
            className={cn(itemStyles, "text-unnotched")}
          >
            {busy ? copy.loggingOut : copy.logOut}
          </button>
          {action.message && (
            <p role="alert" className="px-3 py-2 text-sm font-semibold">
              {action.message}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
