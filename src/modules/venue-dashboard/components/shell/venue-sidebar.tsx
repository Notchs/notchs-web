"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";

import { env } from "@/config/env";
import { venueRoutes } from "@/config/routes";
import { cn } from "@/shared/lib/cn";

import { content, venueNavItems } from "../../content";
import { navBadge } from "../../lib/nav-badge";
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

      <VenueCard pathname={pathname} labelClass={label} />
    </aside>
  );
}

function VenueCard({
  pathname,
  labelClass,
}: {
  pathname: string;
  labelClass: string;
}) {
  const session = useSession().data?.session;
  const onVenuePage = [venueRoutes.profile, venueRoutes.content].some((href) =>
    isActive(pathname, href),
  );
  const onSettings = isActive(pathname, venueRoutes.settings);

  return (
    <div
      className={cn(
        "mt-2 flex flex-col items-stretch gap-1 border-t border-line pt-2.5 wide:flex-row wide:items-center",
        // The team preview's "All pages" link sits in this corner.
        env.siteAccess === "team" && "pb-11",
      )}
    >
      <GuardedLink
        href={venueRoutes.profile}
        title={content.shell.venueProfile(session?.venueName ?? "")}
        aria-current={onVenuePage ? "page" : undefined}
        className={cn(
          "flex min-w-0 flex-1 items-center justify-center gap-2.5 rounded-xl py-2 hover:bg-ink/5 wide:justify-start wide:px-2",
          onVenuePage && "shadow-[inset_0_0_0_1.5px_var(--ink)]",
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
      </GuardedLink>
      <GuardedLink
        href={venueRoutes.settings}
        title={content.shell.settings}
        aria-label={content.shell.settings}
        aria-current={onSettings ? "page" : undefined}
        className={cn(
          "grid size-11 flex-none place-items-center self-center rounded-[10px] text-muted transition-colors duration-150 hover:bg-ink/5 hover:text-ink",
          onSettings && "bg-ink text-volt hover:bg-ink hover:text-volt",
        )}
      >
        <Icon name="settings" size={18} />
      </GuardedLink>
    </div>
  );
}
