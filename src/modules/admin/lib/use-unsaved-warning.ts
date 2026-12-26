"use client";

import { useEffect } from "react";

/** Links that open somewhere else leave this page as it is. */
function leavesPage(event: MouseEvent) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey) return false;
  if (event.shiftKey || event.altKey || !(event.target instanceof Element))
    return false;
  const link = event.target.closest("a");
  return (
    link !== null &&
    link.href !== "" &&
    link.target !== "_blank" &&
    (link.origin !== window.location.origin ||
      link.pathname !== window.location.pathname)
  );
}

/**
 * While `unsaved`, asks `question` before a link or the Back button leaves the
 * page, and lets the browser ask before the tab closes or reloads.
 */
export function useUnsavedWarning(unsaved: boolean, question: string) {
  useEffect(() => {
    if (!unsaved) return;
    const stops = (event: Event) => {
      if (window.confirm(question)) return;
      event.preventDefault();
      event.stopPropagation();
    };
    // Before Next.js sees the click, so every link on the page is covered.
    const onClick = (event: MouseEvent) => {
      if (leavesPage(event)) stops(event);
    };
    const onUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    // Back and Forward. Browsers without the Navigation API don't ask.
    const { navigation } = window as Window & { navigation?: EventTarget };
    const onNavigate = (event: Event) => {
      const { navigationType } = event as Event & { navigationType?: string };
      if (navigationType === "traverse" && event.cancelable) stops(event);
    };

    document.addEventListener("click", onClick, true);
    window.addEventListener("beforeunload", onUnload);
    navigation?.addEventListener("navigate", onNavigate);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("beforeunload", onUnload);
      navigation?.removeEventListener("navigate", onNavigate);
    };
  }, [unsaved, question]);
}
