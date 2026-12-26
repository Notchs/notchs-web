"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { env } from "@/config/env";
import { cn } from "@/shared/lib/cn";
import { jetbrainsMono } from "@/shared/lib/mono-font";

import { Icon, type IconName } from "./icon";
import { DashLink } from "./link";

export type DashNavItem = {
  label: string;
  icon: IconName;
  href: string;
  /** Active only on this exact path, not on pages under it. */
  exact?: boolean;
};

export type DashNavBadge = { text: string; label?: string; loud?: boolean };

/** Hides sidebar text on tablets, where the sidebar is an icon rail. */
export const railHidden = "hidden wide:inline";

/** The team preview's "All pages" link sits in the bottom-left corner. */
const onTeamBuild = env.siteAccess === "team";

export const isActivePath = (
  pathname: string,
  href: string,
  exact?: boolean,
) =>
  exact
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`);

/**
 * Frame of every dashboard page: a sidebar on desktop, an icon rail on
 * tablets and a tab bar on phones. Always the Paper theme, as designed.
 */
export function DashboardFrame({ children }: { children: ReactNode }) {
  return (
    <div
      className={`${jetbrainsMono.variable} row-span-full grid h-svh grid-cols-1 grid-rows-[minmax(0,1fr)_auto] overflow-hidden bg-background tone-paper text-foreground sm:grid-cols-[68px_minmax(0,1fr)] sm:grid-rows-1 wide:grid-cols-[248px_minmax(0,1fr)]`}
    >
      {children}
    </div>
  );
}

/**
 * Full width on desktop and an icon rail, without labels, on tablets. Phones
 * use the tab bar instead.
 */
export function DashboardSidebar({
  label,
  navLabel,
  items,
  badgeFor,
  footer,
  pathname: pathnameOverride,
  isActive,
}: {
  label: string;
  navLabel: string;
  items: readonly DashNavItem[];
  badgeFor?: (href: string) => DashNavBadge | null | undefined;
  /** The account corner under the links. */
  footer: ReactNode;
  /** The path to highlight, when a page belongs under another's link. */
  pathname?: string;
  /** Replaces the path check, for a dashboard whose paths need their own. */
  isActive?: (item: DashNavItem) => boolean;
}) {
  const currentPath = usePathname();
  const pathname = pathnameOverride ?? currentPath;

  return (
    <aside
      aria-label={label}
      className="flex min-h-0 flex-col gap-px border-r border-line bg-card px-2.5 py-3.5 max-sm:hidden"
    >
      <div className="mb-2 flex items-center justify-center gap-2.5 border-b border-line pb-3.5">
        {/* Brand Kit files, unchanged. Tablets show the icon only. */}
        <Image
          src="/brand/notchs-icon-volt.svg"
          alt=""
          width={36}
          height={36}
          className="size-9 flex-none"
        />
        <Image
          src="/brand/notchs-wordmark-ink.svg"
          alt="Notchs"
          width={128}
          height={36}
          className="hidden h-9 w-auto wide:block"
        />
      </div>

      <nav
        aria-label={navLabel}
        className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-x-hidden overflow-y-auto"
      >
        {items.map((item) => {
          const active = isActive
            ? isActive(item)
            : isActivePath(pathname, item.href, item.exact);
          const badge = badgeFor?.(item.href);
          return (
            <DashLink
              key={item.href}
              href={item.href}
              title={item.label}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center justify-center gap-3 rounded-control text-sm whitespace-nowrap transition-colors duration-150 hover:bg-foreground/5 wide:justify-start wide:px-3",
                active &&
                  "bg-foreground font-semibold text-background hover:bg-foreground",
              )}
            >
              <Icon
                name={item.icon}
                size={18}
                className={active ? "text-btn-fg" : undefined}
              />
              <span className={cn("min-w-0 flex-1 truncate", railHidden)}>
                {item.label}
              </span>
              {badge && (
                <span
                  aria-label={badge.label}
                  title={badge.label}
                  className={cn(
                    "rounded-md px-[7px] py-[3px] text-micro leading-none font-semibold",
                    railHidden,
                    badge.loud || active
                      ? "bg-volt text-ink"
                      : "bg-block text-foreground",
                  )}
                >
                  {badge.text}
                </span>
              )}
            </DashLink>
          );
        })}
      </nav>

      <div
        className={cn(
          "mt-2 flex flex-col items-stretch gap-1 border-t border-line pt-2.5 wide:flex-row wide:items-center",
          onTeamBuild && "pb-11",
        )}
      >
        {footer}
      </div>
    </aside>
  );
}

/** The account card at the bottom of the sidebar, plus a settings button. */
export function SidebarAccount({
  href,
  title,
  active,
  initials,
  round,
  name,
  detail,
  settings,
}: {
  href: string;
  title: string;
  active: boolean;
  initials: ReactNode;
  /** A person's round avatar instead of a venue's square one. */
  round?: boolean;
  name: ReactNode;
  detail: ReactNode;
  settings?: { href: string; label: string; active: boolean };
}) {
  return (
    <>
      <DashLink
        href={href}
        title={title}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex min-w-0 flex-1 items-center justify-center gap-2.5 rounded-xl py-2 hover:bg-foreground/5 wide:justify-start wide:px-2",
          active && "shadow-[inset_0_0_0_1.5px_var(--foreground)]",
        )}
      >
        <span
          className={cn(
            "grid size-9 flex-none place-items-center bg-foreground font-display text-sm text-background",
            round ? "rounded-full" : "rounded-control",
          )}
        >
          {initials}
        </span>
        <span className={cn("min-w-0 flex-1", railHidden)}>
          <b className="block truncate text-sm">{name}</b>
          <span className="block truncate text-xs text-muted">{detail}</span>
        </span>
      </DashLink>
      {settings && (
        <DashLink
          href={settings.href}
          title={settings.label}
          aria-label={settings.label}
          aria-current={settings.active ? "page" : undefined}
          className={cn(
            "grid size-11 flex-none place-items-center self-center rounded-control text-muted transition-colors duration-150 hover:bg-foreground/5 hover:text-foreground",
            settings.active &&
              "bg-btn text-btn-fg hover:bg-btn hover:text-btn-fg",
          )}
        >
          <Icon name="settings" size={18} />
        </DashLink>
      )}
    </>
  );
}

/** Phones only. */
export function DashboardTabBar({
  label,
  items,
  current,
  voltHref,
}: {
  label: string;
  items: readonly DashNavItem[];
  /** The href of the active tab. */
  current: string | undefined;
  /** A tab whose active state is Volt instead of Ink (the main action). */
  voltHref?: string;
}) {
  return (
    <nav
      aria-label={label}
      className={cn(
        "flex border-t border-line bg-card pb-[env(safe-area-inset-bottom)] sm:hidden",
        onTeamBuild && "pb-14",
      )}
    >
      {items.map((tab) => {
        const active = tab.href === current;
        return (
          <DashLink
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex h-18 flex-1 flex-col items-center justify-center gap-1 text-micro font-semibold text-muted focus-visible:outline-2 focus-visible:-outline-offset-4",
              active && "text-foreground",
            )}
          >
            <span
              className={cn(
                "grid h-7 w-11 place-items-center rounded-full",
                active &&
                  (tab.href === voltHref
                    ? "bg-volt text-ink"
                    : "bg-btn text-btn-fg"),
              )}
            >
              <Icon name={tab.icon} />
            </span>
            {tab.label}
          </DashLink>
        );
      })}
    </nav>
  );
}

/**
 * Top bar plus scrolling body. The page's single h1 is the top bar title.
 */
export function DashboardPage({
  title,
  back,
  banner,
  actions,
  children,
}: {
  title: string;
  /** Phones only: a back arrow for pages without a tab of their own. */
  back?: { href: string; label: string };
  /** Full-width line above the top bar. */
  banner?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <main className="flex min-h-0 min-w-0 flex-col overflow-hidden">
      {banner}
      <header className="flex h-15 flex-none items-center gap-1.5 border-b border-line bg-background px-4 sm:h-16 sm:gap-3 sm:px-6">
        {back && (
          <DashLink
            href={back.href}
            aria-label={back.label}
            className="-ml-2.5 grid size-11 flex-none place-items-center rounded-control hover:bg-foreground/5 sm:hidden"
          >
            <Icon name="chevL" size={22} />
          </DashLink>
        )}
        <h1 className="m-0 min-w-0 truncate font-display text-[17px] leading-[1.3] tracking-[-.02em] sm:text-xl">
          {title}
        </h1>
        <div className="ml-auto flex flex-none items-center gap-2">
          {actions}
        </div>
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 *:shrink-0 sm:gap-5 sm:p-6">
        {children}
      </div>
    </main>
  );
}
