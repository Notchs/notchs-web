import { afterEach, describe, expect, it } from "vitest";

import { loginHref, nextAfterLogin, wasLoggedOut } from "./login-return";

const open = (path: string) => window.history.replaceState(null, "", path);
afterEach(() => open("/"));

describe("loginHref and back", () => {
  it("carries the reason and the page, with its filters", () => {
    const from = "/admin/audit-log?about=%40test.guest&page=2";
    open(loginHref("/admin/login", { expired: true, from }));
    expect(wasLoggedOut()).toBe(true);
    expect(nextAfterLogin("/admin")).toBe(from);
  });

  it("is the plain login page when there is nothing to say", () => {
    open(loginHref("/login"));
    expect(window.location.search).toBe("");
    expect(wasLoggedOut()).toBe(false);
    expect(nextAfterLogin("/admin")).toBe("/admin");
  });

  it.each([
    "https://other.example",
    "//other.example",
    "/\\other.example",
    "/\t/other.example",
    "/.//other.example",
    "javascript:alert(1)",
    "venues",
  ])("never leaves the site: %j", (next) => {
    open(`/admin/login?${new URLSearchParams({ next })}`);
    expect(nextAfterLogin("/admin")).toBe("/admin");
  });
});
