"use client";

import { useCallback, useEffect, useMemo, type ReactNode } from "react";
import { usePathname } from "next/navigation";

import { routes } from "@/config/routes";
import {
  DashboardFrame,
  DashboardSidebar,
  DashboardTabBar,
  SidebarAccount,
  isActivePath,
  type DashNavItem,
} from "@/shared/components/dashboard/shell";
import { ErrorState } from "@/shared/components/dashboard/states";
import { forgetSignedIn, rememberSignedIn } from "@/shared/lib/signed-in";
import { useSessionEnd } from "@/shared/lib/use-session-end";

import { shellContent } from "../content";
import { getMe, isLoggedOut, type Me } from "../lib/api";
import { initials } from "../lib/format";
import { useLoad } from "../lib/use-load";
import { MeContext } from "./me-context";
import { PageLoading } from "./states";

const { nav } = shellContent;

const navItems: readonly DashNavItem[] = [
  { label: nav.home, icon: "home", href: routes.passport, exact: true },
  { label: nav.notchs, icon: "layers", href: routes.passportNotchs },
  { label: nav.rewards, icon: "gift", href: routes.passportRewards },
  { label: nav.leaderboard, icon: "trophy", href: routes.passportLeaderboard },
  { label: nav.profile, icon: "user", href: routes.passportProfile },
];

/** Phones: the same five, with a shorter label for My Notchs. */
const tabs: readonly DashNavItem[] = navItems.map((item) =>
  item.href === routes.passportNotchs
    ? { ...item, label: nav.notchsShort }
    : item,
);

/** A place's page belongs to My Notchs in the navigation. */
const sectionOf = (pathname: string) =>
  pathname.startsWith(`${routes.passportPlaces}/`)
    ? routes.passportNotchs
    : pathname;

/** The picture's link works for 15 minutes; after 10 the profile gets a new one. */
const PHOTO_FRESH_MS = 10 * 60_000;

/** The customer, and when their picture's link was made. */
type LoadedMe = { me: Me; photoAt: number };

const loadMe = (): Promise<LoadedMe> =>
  getMe().then((me) => ({ me, photoAt: Date.now() }));

/**
 * Frame for every passport page: the same sidebar, icon rail and phone tab
 * bar as the venue dashboard. Loads the customer once; someone who isn't
 * logged in, or whose login ends, goes to the login page. The login link opens
 * from WhatsApp, always on the passport's first page, so there is no way back
 * to this one.
 */
export function PassportShell({ children }: { children: ReactNode }) {
  const ended = useSessionEnd("user", { login: routes.login });
  const me = useLoad(loadMe);
  const { data: loaded, setData } = me;
  const data = ended ? undefined : loaded?.me;
  const loggedOut = ended || isLoggedOut(me.error);

  useEffect(() => {
    if (loggedOut) forgetSignedIn();
  }, [loggedOut]);

  // Lets the homepage open this customer's home city.
  const loggedIn = Boolean(data);
  useEffect(() => {
    if (loggedIn) rememberSignedIn();
  }, [loggedIn]);

  const setMe = useCallback(
    (next: Me) =>
      setData({
        me: next,
        // The same link is as old as it was.
        photoAt:
          loaded && next.photo_url === loaded.me.photo_url
            ? loaded.photoAt
            : Date.now(),
      }),
    [loaded, setData],
  );
  const context = useMemo(
    () =>
      loaded
        ? {
            me: loaded.me,
            setMe,
            isPhotoFresh: () => Date.now() - loaded.photoAt < PHOTO_FRESH_MS,
          }
        : null,
    [loaded, setMe],
  );

  return (
    <DashboardFrame>
      <PassportSidebar me={data} />
      {context && !ended ? (
        <MeContext.Provider value={context}>{children}</MeContext.Provider>
      ) : (
        <main className="flex min-h-0 min-w-0 flex-col overflow-y-auto p-4 sm:p-6">
          {me.error && !loggedOut ? (
            <ErrorState onRetry={me.reload} />
          ) : (
            <PageLoading />
          )}
        </main>
      )}
      <PassportTabBar />
    </DashboardFrame>
  );
}

function PassportSidebar({ me }: { me: Me | undefined }) {
  const pathname = sectionOf(usePathname());

  return (
    <DashboardSidebar
      label={shellContent.sidebarLabel}
      navLabel={shellContent.mainNavigation}
      items={navItems}
      pathname={pathname}
      footer={
        <SidebarAccount
          href={routes.passportProfile}
          title={shellContent.accountTitle}
          active={isActivePath(pathname, routes.passportProfile)}
          round
          initials={me ? initials(me.name) : null}
          name={me?.name ?? (me ? `@${me.handle}` : null)}
          detail={me ? shellContent.accountDetail(me.totals.points) : null}
        />
      }
    />
  );
}

function PassportTabBar() {
  const pathname = sectionOf(usePathname());
  const current = tabs.find((tab) =>
    isActivePath(pathname, tab.href, tab.exact),
  )?.href;

  return (
    <DashboardTabBar
      label={shellContent.mainNavigation}
      items={tabs}
      current={current}
    />
  );
}
