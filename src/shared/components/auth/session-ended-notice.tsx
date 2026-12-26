"use client";

import { useSyncExternalStore } from "react";

import { wasLoggedOut } from "@/shared/lib/login-return";

const MESSAGE =
  "You were logged out to keep your account safe. Please log in again.";

const subscribeNever = () => () => {};

/** On a login page: says why, after an automatic logout. */
export function SessionEndedNotice() {
  // Read in the browser, so the login pages stay static.
  const show = useSyncExternalStore(subscribeNever, wasLoggedOut, () => false);
  if (!show) return null;
  return (
    <p
      role="status"
      className="rounded-[10px] border border-line bg-card px-4 py-3 text-[.9375rem] leading-normal"
    >
      {MESSAGE}
    </p>
  );
}
