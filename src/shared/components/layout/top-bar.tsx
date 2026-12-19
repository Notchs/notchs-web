"use client";

import { useCallback, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { BrandLockup } from "@/shared/components/brand/brand-lockup";
import { CloseIcon, MenuIcon } from "@/shared/components/icons";
import { cn } from "@/shared/lib/cn";
import { useDismiss } from "@/shared/lib/use-dismiss";

import { ThemeToggle } from "./theme-toggle";

export type TopBarLink = { label: string; href: string };

/** Literal class names per breakpoint, so Tailwind sees each one. */
const SHOW_FROM = { md: "md:flex", lg: "lg:flex" } as const;
const HIDE_FROM = { md: "md:hidden", lg: "lg:hidden" } as const;

type TopBarProps = {
  /** Where the logo goes. */
  homeHref: string;
  /** Accessible name of the logo link, e.g. "Notchs home". */
  homeLabel: string;
  /** Links on the right; hidden below `linksFrom`. */
  links?: readonly TopBarLink[];
  /** Accessible name of the links' `<nav>`. */
  navLabel?: string;
  /** Breakpoint from which the links sit in the bar. */
  linksFrom?: keyof typeof SHOW_FROM;
  /** Shown after the theme toggle, e.g. the main button or account menu. */
  actions?: ReactNode;
  /**
   * Below `linksFrom`, a Menu button opens the links in a panel. Leave off
   * when the page has its own phone navigation (the passport's tab bar).
   */
  menu?: boolean;
  /** Shown under the links in the menu panel. */
  menuFooter?: ReactNode;
};

/** Home matches itself only; other links also cover their sub-pages. */
function isCurrent(pathname: string, href: string, homeHref: string) {
  return (
    pathname === href ||
    (href !== homeHref && href !== "/" && pathname.startsWith(`${href}/`))
  );
}

const linkStyles =
  "relative inline-flex min-h-11 items-center rounded-full px-3.5 text-[.9375rem] font-normal whitespace-nowrap text-muted transition-colors duration-150 after:absolute after:bottom-1 after:left-1/2 after:h-0.5 after:w-5 after:-translate-x-1/2 after:rounded-full after:bg-btn after:opacity-0 after:transition-opacity after:duration-200 hover:text-foreground focus-visible:text-foreground aria-[current=page]:text-foreground aria-[current=page]:after:opacity-100";

/**
 * The one top bar for every page (team pick 4.4): a single solid bar in the
 * page colour (Ink in dark mode, Paper in light) with a thin border and 16px
 * corners. Logo on the left; links, a divider, the theme toggle and actions
 * on the right.
 */
export function TopBar({
  homeHref,
  homeLabel,
  links = [],
  navLabel = "Main",
  linksFrom = "lg",
  actions,
  menuFooter,
  menu = false,
}: TopBarProps) {
  const headerRef = useRef<HTMLElement>(null);
  const pathname = usePathname();
  // The page the menu was opened on: moving to another page closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const menuOpen = openOn === pathname;
  const closeMenu = useCallback(() => setOpenOn(null), []);
  useDismiss(headerRef, menuOpen, closeMenu);
  const current = (href: string) =>
    isCurrent(pathname, href, homeHref) ? "page" : undefined;
  const hasLinks = links.length > 0;

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 bg-background px-gutter pt-[max(12px,env(safe-area-inset-top))] pb-3"
    >
      <div className="relative mx-auto max-w-[calc(1440px_-_2_*_var(--gutter))]">
        <div className="flex h-16 items-center rounded-2xl border border-foreground/15 bg-background pr-2.5 pl-5 sm:pl-6">
          <Link
            href={homeHref}
            aria-label={homeLabel}
            onClick={closeMenu}
            // Already on the home page: glide to the top, with a clean address.
            scroll={pathname !== homeHref}
            onNavigate={() => {
              if (pathname === homeHref) window.scrollTo({ top: 0 });
            }}
            className="mr-auto inline-flex min-h-11 items-center"
          >
            <BrandLockup className="h-7 sm:h-8" />
          </Link>

          {hasLinks && (
            <>
              <nav
                aria-label={navLabel}
                className={cn("hidden", SHOW_FROM[linksFrom])}
              >
                <ul className="flex items-center">
                  {links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        aria-current={current(link.href)}
                        className={linkStyles}
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              <span
                aria-hidden="true"
                className={cn(
                  "mx-2 hidden h-6 w-px bg-foreground/15",
                  SHOW_FROM[linksFrom],
                )}
              />
            </>
          )}

          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            {actions}
            {menu && (
              <button
                type="button"
                aria-expanded={menuOpen}
                aria-controls="top-bar-menu"
                onClick={() => setOpenOn(menuOpen ? null : pathname)}
                className={cn(
                  "inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-full px-2.5 text-[.9375rem] font-normal sm:px-3",
                  HIDE_FROM[linksFrom],
                )}
              >
                {menuOpen ? (
                  <CloseIcon className="size-5" />
                ) : (
                  <MenuIcon className="size-5" />
                )}
                <span className="sr-only sm:not-sr-only">Menu</span>
              </button>
            )}
          </div>
        </div>

        {menu && (
          <div
            id="top-bar-menu"
            inert={!menuOpen}
            className={cn(
              "absolute inset-x-0 top-full mt-2 origin-top-right motion-reduce:transition-none sm:left-auto sm:w-72",
              HIDE_FROM[linksFrom],
              menuOpen
                ? "scale-100 opacity-100 transition-[opacity,scale,translate] duration-500 ease-spring"
                : "pointer-events-none -translate-y-2 scale-[.85] opacity-0 transition-[opacity,scale,translate] duration-200 ease-notch",
            )}
          >
            <div className="rounded-2xl border border-foreground/15 bg-background p-1.5 shadow-[0_16px_40px_-16px_rgb(0_0_0/.45)]">
              <nav aria-label="Menu">
                <ul className="grid gap-0.5">
                  {links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        onClick={closeMenu}
                        aria-current={current(link.href)}
                        className="flex min-h-12 w-full items-center justify-between rounded-xl px-3 text-base font-normal transition-colors after:size-1.5 after:rounded-full after:bg-current after:opacity-0 hover:bg-foreground/5 aria-[current=page]:after:opacity-100"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              {menuFooter}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
