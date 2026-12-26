"use client";

import { useSyncExternalStore } from "react";

const subscribeNever = () => () => {};

/** False in the server's HTML, true once the page's own code is running. */
export const useHydrated = () =>
  useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
