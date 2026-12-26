"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { useToast } from "@/shared/components/dashboard/toast";

/**
 * Asks who the person is again on each new page, and when their role doesn't
 * allow a call. It says that last one too: the button may be gone by then.
 *
 * Use it only in a component drawn once someone is logged in: the address
 * isn't known while Next.js prepares the pages (usePathname would stop the
 * build).
 */
export function useRoleWatch({
  onRefused,
  askAgain,
  refusedWords,
}: {
  onRefused: (listener: () => void) => () => void;
  askAgain: () => void;
  refusedWords: string;
}) {
  const toast = useToast();
  const pathname = usePathname();
  const askedOn = useRef(pathname);
  useEffect(() => {
    if (askedOn.current === pathname) return;
    askedOn.current = pathname;
    askAgain();
  }, [pathname, askAgain]);
  useEffect(
    () =>
      onRefused(() => {
        toast(refusedWords, "alert");
        askAgain();
      }),
    [onRefused, toast, askAgain, refusedWords],
  );
}
