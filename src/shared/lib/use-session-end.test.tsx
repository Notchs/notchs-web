import { act, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { adminRoutes, routes } from "@/config/routes";
import { SessionEndedNotice } from "@/shared/components/auth";

import { leaveTo } from "./login-return";
import { sessionRequest } from "./session";
import { useSessionEnd } from "./use-session-end";

vi.mock("./login-return", async (original) => ({
  ...(await original<typeof import("./login-return")>()),
  leaveTo: vi.fn(),
}));

const refuse = (code: string) =>
  vi.stubGlobal(
    "fetch",
    vi.fn(
      async () =>
        new Response(
          JSON.stringify({ success: false, error: { code, message: "No" } }),
          { status: 401 },
        ),
    ),
  );

function Frame({ home }: { home?: string }) {
  const ended = useSessionEnd("admin", { login: adminRoutes.login, home });
  return <p>{ended ? "Closed" : "Private"}</p>;
}

const open = (path: string) => window.history.replaceState(null, "", path);
const callFails = () =>
  act(() =>
    Promise.all([
      sessionRequest("admin")("/a").catch(() => {}),
      sessionRequest("admin")("/b").catch(() => {}),
    ]),
  );

beforeEach(() => vi.mocked(leaveTo).mockClear());
afterEach(() => {
  open("/");
  vi.unstubAllGlobals();
});

describe("useSessionEnd", () => {
  it("hides the page and opens the login page once, with the way back", async () => {
    open(`${adminRoutes.venues}/VEN-TEST0001?x=1`);
    refuse("auth.session_expired");
    render(<Frame home={adminRoutes.dashboard} />);
    expect(screen.getByText("Private")).toBeTruthy();
    await callFails();
    expect(screen.getByText("Closed")).toBeTruthy();
    await waitFor(() => expect(leaveTo).toHaveBeenCalledTimes(1));
    const next = encodeURIComponent(`${adminRoutes.venues}/VEN-TEST0001?x=1`);
    expect(leaveTo).toHaveBeenCalledWith(
      `${adminRoutes.login}?ended=expired&next=${next}`,
    );
  });

  it("gives no reason for any other 401, and no way back to the first page", async () => {
    open(adminRoutes.dashboard);
    refuse("auth.not_authenticated");
    render(<Frame home={adminRoutes.dashboard} />);
    await callFails();
    expect(leaveTo).toHaveBeenCalledWith(adminRoutes.login);
  });

  it("leaves the page out for an app that can't return to it", async () => {
    open(routes.passportRewards);
    refuse("auth.session_expired");
    render(<Frame />);
    await callFails();
    expect(leaveTo).toHaveBeenCalledWith(`${adminRoutes.login}?ended=expired`);
  });
});

describe("SessionEndedNotice", () => {
  const message =
    "You were logged out to keep your account safe. Please log in again.";

  it("shows only after an automatic logout", () => {
    open("/login?ended=expired");
    const { unmount } = render(<SessionEndedNotice />);
    expect(screen.getByRole("status").textContent).toBe(message);
    unmount();
    open("/login");
    render(<SessionEndedNotice />);
    expect(screen.queryByText(message)).toBeNull();
  });
});
