"use client";

import { useEffect, useMemo, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { routes } from "@/config/routes";
import { siteConfig } from "@/config/site";
import { NotchGlyph } from "@/shared/components/brand/notch-glyph";
import { HomeIcon, TrophyIcon, UserIcon } from "@/shared/components/icons";
import { TopBar } from "@/shared/components/layout/top-bar";
import { cn } from "@/shared/lib/cn";

import { shellContent } from "../content";
import { getMe, isLoggedOut } from "../lib/api";
import { USES_MOCK } from "../lib/config";
import { useLoad } from "../lib/use-load";
import { AccountMenu } from "./account-menu";
import { MeContext } from "./me-context";
import { NotificationsMenu } from "./notifications-menu";
import { LoadError, PageLoading } from "./states";

const { nav } = shellContent;

const tabs = [
  { href: routes.passport, label: nav.home, Icon: HomeIcon },
  { href: routes.passportNotchs, label: nav.notchs, Icon: NotchGlyph },
  {
    href: routes.passportLeaderboard,
    label: nav.leaderboard,
    Icon: TrophyIcon,
  },
  { href: routes.passportProfile, label: nav.profile, Icon: UserIcon },
];

/** The top bar shows the first three; the account menu covers Profile. */
const barLinks = tabs.slice(0, 3).map(({ href, label }) => ({ href, label }));

/** Home matches itself only; other tabs also cover their sub-pages. */
const isCurrent = (pathname: string, href: string) =>
  pathname === href ||
  (href !== routes.passport && pathname.startsWith(`${href}/`));

/**
 * Frame for every passport page: the site's top bar (logo, tabs, account
 * menu) and, on phones and small tablets, an app-style tab bar along the
 * bottom in place of the bar's tabs. Loads the customer once; someone who
 * isn't logged in goes to the login page.
 */
export function PassportShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const me = useLoad(getMe);
  const { data, setData } = me;
  const loggedOut = isLoggedOut(me.error);

  useEffect(() => {
    if (loggedOut) router.replace(routes.login);
  }, [loggedOut, router]);

  const context = useMemo(
    () => (data ? { me: data, setMe: setData } : null),
    [data, setData],
  );

  return (
    <>
      {/* The site's one top bar. Below md the tabs move to the bottom bar. */}
      <TopBar
        homeHref={routes.passport}
        homeLabel={`${siteConfig.name} passport home`}
        links={barLinks}
        navLabel={nav.label}
        linksFrom="md"
        actions={
          <>
            <NotificationsMenu />
            {/* Phones reach the profile from the bottom tab bar. */}
            {data && (
              <span className="max-md:hidden">
                <AccountMenu name={data.name} photoUrl={data.photo_url} />
              </span>
            )}
          </>
        }
      />

      <main className="px-gutter pt-6 pb-10 sm:pt-8 sm:pb-14">
        <div className="mx-auto w-full max-w-[1180px]">
          {USES_MOCK && (
            <p className="mb-4 inline-flex rounded-full border border-dashed border-line px-2.5 py-1 text-[.6875rem] font-semibold tracking-[.12em] text-muted uppercase">
              {shellContent.mockData}
            </p>
          )}
          {context ? (
            <MeContext.Provider value={context}>{children}</MeContext.Provider>
          ) : me.error && !loggedOut ? (
            <LoadError onRetry={me.reload} />
          ) : (
            <PageLoading />
          )}
        </div>
      </main>

      <nav
        aria-label={nav.label}
        className="sticky bottom-0 z-40 border-t border-foreground/15 bg-background px-4 pt-2.5 pb-[max(14px,env(safe-area-inset-bottom))] md:hidden"
      >
        <ul className="mx-auto grid max-w-lg grid-cols-4 gap-1">
          {tabs.map((tab) => {
            const current = isCurrent(pathname, tab.href);
            return (
              <li key={tab.href}>
                <Link
                  href={tab.href}
                  aria-current={current ? "page" : undefined}
                  className={cn(
                    "flex min-h-14 flex-col items-center justify-center gap-1 text-[.6875rem] font-normal text-muted",
                    current && "font-semibold text-foreground",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "grid h-8 w-14 place-items-center rounded-full transition-colors",
                      current && "bg-volt text-ink",
                    )}
                  >
                    <tab.Icon
                      className={cn(
                        "size-5.5",
                        tab.Icon === NotchGlyph && "size-4.5",
                      )}
                    />
                  </span>
                  {tab.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
