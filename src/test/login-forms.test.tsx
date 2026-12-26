import { act } from "@testing-library/react";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AdminLogin } from "@/modules/admin";
import { TeamLoginPage } from "@/modules/team-access";
import { VenueLoginPage } from "@/modules/venue-auth";

vi.mock("next/navigation", () => ({
  usePathname: () => "/login",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

let root: Root | undefined;
afterEach(() => {
  act(() => root?.unmount());
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

/**
 * Pressed before the page's code runs, a login form would be sent by the
 * browser itself: nobody is logged in and the password is in the address.
 */
describe("a login form's button", () => {
  it.each([
    ["admin", <AdminLogin key="admin" />],
    ["venue", <VenueLoginPage key="venue" />],
    ["team", <TeamLoginPage key="team" />],
  ])("%s: can't be pressed until the page is ready", async (_name, page) => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("{}", { status: 401 })),
    );
    const container = document.createElement("div");
    document.body.append(container);
    container.innerHTML = renderToString(page);
    const button = () =>
      container.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    expect(button().disabled).toBe(true);

    await act(async () => {
      root = hydrateRoot(container, page);
    });
    expect(button().disabled).toBe(false);
  });

  it("sends what was typed before the page was ready", async () => {
    const sent: unknown[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string, init: RequestInit = {}) => {
        if (init.body) sent.push(JSON.parse(String(init.body)));
        return new Response("{}", { status: 401 });
      }),
    );
    const container = document.createElement("div");
    document.body.append(container);
    const page = <VenueLoginPage />;
    container.innerHTML = renderToString(page);
    const field = (type: string) =>
      container.querySelector<HTMLInputElement>(`input[type="${type}"]`)!;
    field("email").value = "owner@test.example";
    field("password").value = "made-up-password";
    await act(async () => {
      root = hydrateRoot(container, page);
    });
    await act(async () =>
      container
        .querySelector<HTMLButtonElement>('button[type="submit"]')!
        .click(),
    );
    expect(sent).toContainEqual({
      email: "owner@test.example",
      password: "made-up-password",
    });
  });
});
