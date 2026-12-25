import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { adminRoutes } from "@/config/routes";
import { ApiError } from "@/shared/lib/api-client";

import { adminContent } from "../content";
import { adminApi } from "../lib/api";
import { adminMe } from "../test-data";
import { AdminProfile } from "./admin-profile";
import { AdminProfileMenu } from "./admin-profile-menu";
import { AdminSidebar } from "./admin-sidebar";

const copy = adminContent.profile;

let role: "admin" | "reviewer" = "reviewer";
vi.mock("./admin-gate", () => ({
  useAdmin: () => adminMe(role),
}));

vi.mock("next/navigation", () => ({ usePathname: () => "/admin" }));

const goTo = vi.fn();
beforeEach(() => {
  role = "reviewer";
  goTo.mockReset();
  vi.stubGlobal("location", { replace: goTo });
});
afterEach(() => vi.unstubAllGlobals());

const trigger = () =>
  screen.getByRole("button", { name: copy.open("Test Person") });
async function openMenu() {
  render(<AdminProfileMenu />);
  await userEvent.click(trigger());
}
const logOut = () => screen.getByRole("button", { name: copy.logOut });

describe("AdminProfileMenu", () => {
  it("offers the profile page and logging out, nothing else", async () => {
    await openMenu();
    expect(trigger().getAttribute("aria-expanded")).toBe("true");
    const view = screen.getByRole("link", { name: copy.view });
    expect(view.getAttribute("href")).toBe(adminRoutes.profile);
    expect(screen.getAllByRole("link")).toHaveLength(1);
    // The menu's own button and Log out.
    expect(screen.getAllByRole("button")).toEqual([trigger(), logOut()]);
  });

  it("offers System management to the Admin role only", async () => {
    role = "admin";
    await openMenu();
    expect(
      screen.getByRole("link", { name: copy.system }).getAttribute("href"),
    ).toBe(adminRoutes.team);
  });

  it("closes on Escape", async () => {
    await openMenu();
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByText(copy.view)).toBeNull();
  });

  it("closes the phones' sections menu, so it can't cover the profile", async () => {
    render(<AdminSidebar />);
    const sections = screen.getByRole("button", { name: adminContent.menu });
    await userEvent.click(sections);
    expect(sections.getAttribute("aria-expanded")).toBe("true");
    await userEvent.click(trigger());
    expect(sections.getAttribute("aria-expanded")).toBe("false");
    expect(screen.getByRole("link", { name: copy.view })).toBeTruthy();
  });

  it("logs out once, even on a double click, then opens the login", async () => {
    let finish = () => {};
    const call = vi
      .spyOn(adminApi, "logout")
      .mockReturnValue(new Promise<void>((done) => (finish = done)));
    await openMenu();
    await userEvent.dblClick(logOut());
    expect(call).toHaveBeenCalledTimes(1);
    expect(goTo).not.toHaveBeenCalled();
    finish();
    await waitFor(() => expect(goTo).toHaveBeenCalledWith(adminRoutes.login));
  });

  it("stays and says so when logging out fails, and can try again", async () => {
    vi.spyOn(adminApi, "logout").mockRejectedValueOnce(
      new ApiError(500, "test.down", "Down"),
    );
    await openMenu();
    await userEvent.click(logOut());
    expect((await screen.findByRole("alert")).textContent).toBe(
      adminContent.actionFailed,
    );
    expect(goTo).not.toHaveBeenCalled();
    vi.mocked(adminApi.logout).mockResolvedValue();
    await userEvent.click(logOut());
    await waitFor(() => expect(goTo).toHaveBeenCalledTimes(1));
  });
});

describe("AdminProfile", () => {
  it("shows the admin's own details, the theme and changing the password", () => {
    render(<AdminProfile />);
    for (const text of ["Test Person", "t@test.example", "Reviewer"])
      expect(screen.getByText(text)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Dark" })).toBeTruthy();
    expect(
      screen.getByRole("button", { name: adminContent.password.save }),
    ).toBeTruthy();
  });
});
