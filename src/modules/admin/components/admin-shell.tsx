import type { ReactNode } from "react";

import { jetbrainsMono } from "@/shared/lib/mono-font";

import { AdminProfileMenu } from "./admin-profile-menu";
import { AdminSidebar } from "./admin-sidebar";
import { PageAccess } from "./page-access";

/**
 * Frame of every admin page: sidebar (or top bar on phones) and content. The
 * profile menu is top right: in its own bar here, or in the phones' top bar.
 */
export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <div
      className={`${jetbrainsMono.variable} row-span-full grid min-h-svh grid-rows-[auto_1fr] lg:grid-cols-[16rem_minmax(0,1fr)] lg:grid-rows-none`}
    >
      <AdminSidebar />
      <div className="min-w-0">
        <header className="sticky top-0 z-30 hidden h-20 items-center justify-end border-b border-line bg-background px-gutter lg:flex">
          <AdminProfileMenu />
        </header>
        <main className="px-gutter py-8 lg:py-10">
          <div className="mx-auto max-w-[72rem]">
            <PageAccess>{children}</PageAccess>
          </div>
        </main>
      </div>
    </div>
  );
}
