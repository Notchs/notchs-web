"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { MouseEvent } from "react";

import { routes } from "@/config/routes";
import { ArrowLeftIcon } from "@/shared/components/icons";

import { backLabel } from "../content";

/**
 * True when the previous page in this tab is on this site. The Navigation
 * API lists only this site's pages and sees moves inside the site, which
 * `document.referrer` does not; older browsers fall back to the referrer.
 */
function cameFromThisSite() {
  const navigation = (
    window as Window & { navigation?: { canGoBack: boolean } }
  ).navigation;
  if (navigation) return navigation.canGoBack;
  if (!document.referrer || window.history.length < 2) return false;
  try {
    return new URL(document.referrer).origin === window.location.origin;
  } catch {
    return false;
  }
}

/**
 * Back to where the visitor came from on this site (e.g. For customers);
 * from anywhere else, or without JavaScript, it goes to the homepage.
 */
export function BackLink() {
  const router = useRouter();

  const goBack = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!cameFromThisSite()) return;
    event.preventDefault();
    router.back();
  };

  return (
    <Link
      href={routes.home}
      onClick={goBack}
      className="group -ml-1 inline-flex min-h-11 items-center gap-2 rounded-full pr-3 pl-1 text-[.9375rem] font-semibold text-muted transition-colors duration-150 hover:text-foreground"
    >
      <ArrowLeftIcon className="size-4.5 transition-transform duration-250 ease-notch group-hover:-translate-x-[3px]" />
      {backLabel}
    </Link>
  );
}
