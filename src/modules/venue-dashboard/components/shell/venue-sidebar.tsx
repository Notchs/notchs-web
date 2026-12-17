"use client";

import { usePathname } from "next/navigation";
import { useRef, useState } from "react";

import { env } from "@/config/env";
import { NotchGlyph } from "@/shared/components/brand/notch-glyph";
import { cn } from "@/shared/lib/cn";

import { content, venueMenuItems, venueNavItems } from "../../content";
import { navBadge } from "../../lib/nav-badge";
import { useDismiss } from "@/shared/lib/use-dismiss";
import { useLogOut } from "../../hooks/use-log-out";
import { useSession } from "../../hooks/use-session";
import { GuardedLink } from "../ui/guarded-link";
import { Icon } from "../ui/icon";

const isActive = (pathname: string, href: string, exact?: boolean) =>
  exact
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`);

/**
 * Full width on desktop and an icon rail, without labels, on tablets. Phones
 * use the tab bar instead.
 */
export function VenueSidebar() {
  const pathname = usePathname();
  const account = useSession().data?.account;
  const label = "hidden wide:inline";

  return (
    <aside
      aria-label={content.shell.navigationLabel}
      className="flex min-h-0 flex-col gap-px border-r border-line bg-card px-2.5 py-3.5 max-sm:hidden"
    >
      <div className="mb-2 flex items-center justify-center gap-2.5 border-b border-line pb-3.5 wide:justify-start wide:px-2">
        <span className="grid size-8 flex-none place-items-center rounded-lg bg-ink text-volt">
          <NotchGlyph className="size-4.5" />
        </span>
        <span className="hidden flex-col gap-0.5 wide:flex">
          <b className="block font-display text-lg leading-none tracking-[-.02em]">
            {content.shell.brand}
          </b>
          <span className="block font-mono text-[10px] tracking-[.08em] text-muted">
            {content.shell.forVenues}
          </span>
        </span>
      </div>

      <nav
        aria-label={content.shell.mainNavigation}
        className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-x-hidden overflow-y-auto"
      >
        {venueNavItems.map((item) => {
          const active = isActive(pathname, item.href, item.exact);
          const badge = navBadge(item.href, account);
          return (
            <GuardedLink
              key={item.href}
              href={item.href}
              title={item.label}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center justify-center gap-3 rounded-[10px] text-sm whitespace-nowrap transition-colors duration-150 hover:bg-ink/5 wide:justify-start wide:px-3",
                active && "bg-ink font-semibold text-paper hover:bg-ink",
              )}
            >
              <Icon
                name={item.icon}
                size={18}
                className={active ? "text-volt" : undefined}
              />
              <span className={cn("min-w-0 flex-1 truncate", label)}>
                {item.label}
              </span>
              {badge && (
                <span
                  aria-label={badge.label}
                  title={badge.label}
                  className={cn(
                    "rounded-md px-[7px] py-[3px] text-[11px] leading-none font-semibold",
                    label,
                    badge.loud || active
                      ? "bg-volt text-ink"
                      : "bg-block text-ink",
                  )}
                >
                  {badge.text}
                </span>
              )}
            </GuardedLink>
          );
        })}
      </nav>

      <VenueMenu pathname={pathname} labelClass={label} />
    </aside>
  );
}

function VenueMenu({
  pathname,
  labelClass,
}: {
  pathname: string;
  labelClass: string;
}) {
  const { data } = useSession();
  const session = data?.session;
  const logOut = useLogOut();
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  useDismiss(container, open, () => setOpen(false));
  const inMenu = venueMenuItems.some((item) => isActive(pathname, item.href));
  const menuItem =
    "flex cursor-pointer items-center gap-2.5 rounded-lg p-2.5 text-sm hover:bg-ink/5";
  const close = () => setOpen(false);

  return (
    <div
      ref={container}
      className={cn(
        "relative mt-2 border-t border-line pt-2.5",
        // The team preview's "All pages" link sits in this corner.
        env.siteAccess === "team" && "pb-11",
      )}
    >
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        title={content.shell.venueMenu(session?.venueName ?? "")}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl py-2 text-left hover:bg-ink/5 aria-expanded:bg-ink/5 wide:justify-start wide:px-2",
          inMenu && "shadow-[inset_0_0_0_1.5px_var(--ink)]",
        )}
      >
        <span className="grid size-9 flex-none place-items-center rounded-[10px] bg-ink font-display text-sm text-paper">
          {session?.venueInitial}
        </span>
        <span className={cn("min-w-0 flex-1", labelClass)}>
          <b className="block truncate text-sm">{session?.venueName}</b>
          <span className="block truncate text-xs text-muted">
            {session && `${session.memberName} · ${session.memberRole}`}
          </span>
        </span>
        <span className={cn("text-muted", labelClass)}>
          <Icon name="chevUD" size={16} />
        </span>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute bottom-0 left-[calc(100%+12px)] z-50 flex max-h-[80svh] w-62 animate-pop flex-col gap-0.5 overflow-y-auto rounded-xl border border-ink/16 bg-card p-1.5 shadow-[0_16px_40px_-16px_rgb(15_15_20/0.35)] *:flex-none wide:bottom-[calc(100%+8px)] wide:left-0 wide:w-full"
        >
          <div className="p-2.5">
            <b className="block text-sm">
              {session && `${session.memberName} · ${session.memberRole}`}
            </b>
            <span className="block truncate text-xs text-muted">
              {session?.memberEmail}
            </span>
          </div>
          <span className="my-1 h-px bg-line" />
          {venueMenuItems.map((item) => (
            <GuardedLink
              key={item.href}
              href={item.href}
              role="menuitem"
              onClick={close}
              className={cn(
                menuItem,
                isActive(pathname, item.href) && "bg-ink/5 font-semibold",
              )}
            >
              <Icon name={item.icon} size={18} />
              {item.label}
            </GuardedLink>
          ))}
          <span className="my-1 h-px bg-line" />
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              close();
              logOut();
            }}
            className={cn(
              menuItem,
              "w-full text-left text-unnotched hover:bg-unnotched/8",
            )}
          >
            <Icon name="logout" size={18} />
            {content.shell.logOut}
          </button>
        </div>
      )}
    </div>
  );
}
