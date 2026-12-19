"use client";

import { useEffect, useMemo, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";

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

import { shellContent } from "../content";
import { getMe, isLoggedOut, type Me } from "../lib/api";
import { useLoad } from "../lib/use-load";
import { exampleBoard, exampleTotals } from "../mock/dashboard.dummydata";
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

export const initials = (name: string | null) =>
  (name ?? "")
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "N";

/**
 * Frame for every passport page: the same sidebar, icon rail and phone tab
 * bar as the venue dashboard. Loads the customer once; someone who isn't
 * logged in goes to the login page.
 */
export function PassportShell({ children }: { children: ReactNode }) {
  const router = useRouter();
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
    <DashboardFrame>
      <PassportSidebar me={data} />
      {context ? (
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
  const { xp } = exampleTotals();
  const rank = exampleBoard("all", { name: null, handle: null, xp }).find(
    (row) => row.me,
  )?.rank;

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
          detail={rank ? shellContent.accountDetail(xp, rank) : null}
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
