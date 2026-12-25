"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { adminRoutes } from "@/config/routes";
import { ToastProvider, useToast } from "@/shared/components/dashboard/toast";
import { NotchLoader } from "@/shared/components/ui/notch-loader";
import { ApiError } from "@/shared/lib/api-client";
import { useSessionEnd } from "@/shared/lib/use-session-end";

import { adminContent } from "../content";
import { adminApi, onRefused, type AdminMe } from "../lib/api";
import { useAdminQuery } from "../lib/use-admin-query";

const AdminContext = createContext<AdminMe | null>(null);

/** The logged-in admin. Only inside AdminGate. */
export function useAdmin() {
  const admin = useContext(AdminContext);
  if (!admin) throw new Error("useAdmin needs AdminGate");
  return admin;
}

/**
 * Shows the panel only to a logged-in admin; others go to the admin login, and
 * so does an admin whose login ends while a page is open.
 *
 * An Admin may change a role at any time, so who they are and what they can do
 * is asked again on each page, and when the API refuses a call.
 */
export function AdminGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const ended = useSessionEnd("admin", {
    login: adminRoutes.login,
    home: adminRoutes.dashboard,
  });
  const { data, error, refresh } = useAdminQuery(adminApi.me);
  // Kept when asking again fails: that must not close a page being worked on.
  const [known, setKnown] = useState<AdminMe>();
  if (data && data !== known) setKnown(data);
  const me = data ?? known;

  useEffect(() => {
    // A 401 is the login ending, above.
    if (error instanceof ApiError && error.status === 403)
      router.replace(adminRoutes.login);
  }, [error, router]);

  if (!me && error && !(error instanceof ApiError && error.status < 500)) {
    return (
      <div className="grid min-h-svh place-items-center p-6 text-center">
        <div className="grid gap-3">
          <p className="font-semibold">{adminContent.loadFailed}</p>
          <button
            type="button"
            onClick={refresh}
            className="min-h-11 cursor-pointer rounded-full border border-line px-5"
          >
            {adminContent.retry}
          </button>
        </div>
      </div>
    );
  }
  if (!me || ended) {
    return (
      <div className="grid min-h-svh place-items-center">
        <NotchLoader />
      </div>
    );
  }
  return (
    <AdminContext.Provider value={me}>
      <ToastProvider>
        <RoleWatch askAgain={refresh} />
        {children}
      </ToastProvider>
    </AdminContext.Provider>
  );
}

/**
 * Asks who the person is again on each new page, and when their role doesn't
 * allow a call. It says that last one too: the button may be gone by then.
 *
 * Its own component, drawn only once someone is logged in: the address isn't
 * known while Next.js prepares the pages (usePathname would stop the build).
 */
function RoleWatch({ askAgain }: { askAgain: () => void }) {
  const toast = useToast();
  const pathname = usePathname();
  const askedOn = useRef(pathname);
  useEffect(() => {
    if (askedOn.current === pathname) return;
    askedOn.current = pathname;
    askAgain();
  }, [pathname, askAgain]);
  useEffect(
    () =>
      onRefused(() => {
        toast(adminContent.denied, "alert");
        askAgain();
      }),
    [toast, askAgain],
  );
  return null;
}
