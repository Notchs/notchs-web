import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { adminRoutes } from "@/config/routes";
import { ToastProvider } from "@/shared/components/dashboard/toast";
import { ApiError } from "@/shared/lib/api-client";

import { adminContent } from "../content";
import {
  adminApi,
  type AdminRole,
  type PermissionModule,
  type VenueRole,
} from "../lib/api";
import { AdminRoles } from "./admin-roles";

const copy = adminContent.roles;

/** Test data only. "Test module" is one this website has never heard of. */
const modules: PermissionModule[] = [
  {
    module: "venues",
    label: "Venues",
    always_on: false,
    actions: [
      { action: "view", description: "See venues" },
      { action: "edit", description: "Fix a venue" },
    ],
  },
  {
    module: "test_new",
    label: "Test module",
    always_on: false,
    actions: [
      { action: "view", description: "See it" },
      { action: "create", description: "Add it" },
      { action: "edit", description: "Change it" },
      { action: "delete", description: "Delete it" },
    ],
  },
];
const role = (over: Partial<AdminRole>): AdminRole => ({
  admin_role_code: "ROL-TEST0002",
  name: "Reviewer",
  description: null,
  is_locked: false,
  member_count: 3,
  permissions: ["venues.view"],
  ...over,
});
const admin = role({
  admin_role_code: "ROL-TEST0001",
  name: "Admin",
  is_locked: true,
  member_count: 1,
});
const support = role({
  admin_role_code: "ROL-TEST0003",
  name: "Support",
  member_count: 0,
  permissions: [],
});

/** Test data only: the venue site's modules, and its one role. */
const venueModules: PermissionModule[] = [
  {
    module: "rewards",
    label: "Rewards",
    always_on: false,
    actions: [
      { action: "view", description: "See rewards" },
      { action: "create", description: "Suggest a reward" },
    ],
  },
  {
    module: "account",
    label: "Account",
    always_on: true,
    actions: [
      { action: "view", description: "See their login" },
      { action: "edit", description: "Change their password" },
    ],
  },
];
const owner: VenueRole = {
  role: "owner",
  name: "Venue owner",
  member_count: 42,
  permissions: [],
};

let save: ReturnType<typeof vi.fn>;
let confirm: ReturnType<typeof vi.fn>;
beforeEach(() => {
  vi.spyOn(adminApi, "permissions").mockResolvedValue(modules);
  vi.spyOn(adminApi, "roles").mockResolvedValue([admin, role({}), support]);
  vi.spyOn(adminApi, "venuePermissions").mockResolvedValue(venueModules);
  vi.spyOn(adminApi, "venueRoles").mockResolvedValue([owner]);
  save = vi.fn(async (code: string, permissions: string[]) =>
    role({ admin_role_code: code, permissions }),
  );
  vi.spyOn(adminApi, "saveRolePermissions").mockImplementation(
    save as typeof adminApi.saveRolePermissions,
  );
  confirm = vi.fn(() => false);
  vi.stubGlobal("confirm", confirm);
  return () => vi.unstubAllGlobals();
});

async function open() {
  render(
    <ToastProvider>
      <AdminRoles />
    </ToastProvider>,
  );
  await screen.findByRole("table");
}
const picker = () => screen.getByLabelText<HTMLSelectElement>(copy.role);
const box = (module: string, action: string) =>
  screen.getByRole<HTMLInputElement>("checkbox", {
    name: copy.box(module, action),
  });
const press = (module: string, action: string) =>
  userEvent.click(box(module, action));
const saveButton = () =>
  screen.getByRole<HTMLButtonElement>("button", { name: copy.save });
const refuse = (status: number, code: string) =>
  save.mockRejectedValue(new ApiError(status, code, "API words"));

describe("the grid", () => {
  it("opens on the first role that can change, with its ticks", async () => {
    await open();
    expect(picker().value).toBe("team:ROL-TEST0002");
    expect(
      [...picker().options].map((option) => option.textContent),
    ).toEqual([
      "Admin · 1 person",
      "Reviewer · 3 people",
      "Support · 0 people",
      "Venue owner · 42 venues",
    ]);
    expect(screen.getByText(copy.needNew)).toBeTruthy();
    expect(box("Venues", "View").checked).toBe(true);
    expect(box("Venues", "Edit").checked).toBe(false);
    expect(box("Venues", "Edit").title).toBe("Fix a venue");
    expect(saveButton().disabled).toBe(true);
  });

  it("draws whatever modules the API sends, and a dash for no action", async () => {
    await open();
    expect(screen.getAllByRole("checkbox")).toHaveLength(6);
    expect(screen.getAllByText(copy.notAvailable)).toHaveLength(2);
    expect(box("Test module", "Delete")).toBeTruthy();
  });

  it("shows Admin with everything ticked and nothing to change", async () => {
    await open();
    await userEvent.selectOptions(picker(), "team:ROL-TEST0001");
    for (const tick of screen.getAllByRole<HTMLInputElement>("checkbox"))
      expect([tick.checked, tick.disabled]).toEqual([true, true]);
    expect(screen.getByText(copy.locked)).toBeTruthy();
    expect(screen.queryByRole("button", { name: copy.save })).toBeNull();
  });
});

describe("ticking", () => {
  it.each(["Create", "Edit", "Delete"])("%s also ticks View", async (name) => {
    await open();
    await press("Test module", name);
    expect(box("Test module", "View").checked).toBe(true);
    expect(box("Test module", name).checked).toBe(true);
  });

  it("taking View away takes the row's others, and no other row's", async () => {
    await open();
    await press("Test module", "Create");
    await press("Test module", "Delete");
    await press("Test module", "View");
    for (const name of ["View", "Create", "Edit", "Delete"])
      expect(box("Test module", name).checked).toBe(false);
    expect(box("Venues", "View").checked).toBe(true);
    // Back to how it was saved, so there is nothing to save.
    expect(saveButton().disabled).toBe(true);
  });
});

describe("saving", () => {
  it("sends the full list and shows the role as the API saved it", async () => {
    save.mockResolvedValue(
      role({ permissions: ["venues.view", "test_new.view"] }),
    );
    await open();
    await press("Venues", "Edit");
    await userEvent.click(saveButton());
    expect(save).toHaveBeenCalledExactlyOnceWith("ROL-TEST0002", [
      "venues.view",
      "venues.edit",
    ]);
    expect(await screen.findByText(copy.saved)).toBeTruthy();
    expect(box("Venues", "Edit").checked).toBe(false);
    expect(box("Test module", "View").checked).toBe(true);
    expect(saveButton().disabled).toBe(true);
  });

  it("saves once on a double click, and holds the boxes meanwhile", async () => {
    let finish: (saved: AdminRole) => void = () => {};
    save.mockReturnValue(new Promise<AdminRole>((done) => (finish = done)));
    await open();
    await press("Venues", "Edit");
    await userEvent.dblClick(saveButton());
    expect(save).toHaveBeenCalledTimes(1);
    expect(box("Venues", "Edit").disabled).toBe(true);
    finish(role({ permissions: ["venues.view", "venues.edit"] }));
    await waitFor(() => expect(box("Venues", "Edit").disabled).toBe(false));
  });

  it.each([
    [409, "admin_roles.locked", copy.errors.locked],
    [422, "admin_roles.permission_unknown", copy.errors.permissionUnknown],
    [500, "test.down", adminContent.actionFailed],
  ])("keeps the ticks after a %i %s", async (status, code, words) => {
    refuse(status, code);
    await open();
    await press("Venues", "Edit");
    await userEvent.click(saveButton());
    expect((await screen.findByRole("alert")).textContent).toBe(words);
    expect(box("Venues", "Edit").checked).toBe(true);
    expect(saveButton().disabled).toBe(false);
  });

  it("loads the roles again when the role is gone", async () => {
    refuse(404, "admin_roles.not_found");
    await open();
    await press("Venues", "Edit");
    vi.mocked(adminApi.roles).mockResolvedValue([admin, support]);
    await userEvent.click(saveButton());
    await waitFor(() => expect(picker().value).toBe("team:ROL-TEST0003"));
    expect(screen.getByText(copy.errors.notFound)).toBeTruthy();
    expect(screen.queryByRole("option", { name: /Reviewer/ })).toBeNull();
    expect(saveButton().disabled).toBe(true);
  });
});

describe("unsaved changes", () => {
  it("asks before another role, and stays when the answer is no", async () => {
    await open();
    await press("Venues", "Edit");
    await userEvent.selectOptions(picker(), "team:ROL-TEST0003");
    expect(confirm).toHaveBeenCalledExactlyOnceWith(copy.leave);
    expect(picker().value).toBe("team:ROL-TEST0002");
    expect(box("Venues", "Edit").checked).toBe(true);

    confirm.mockReturnValue(true);
    await userEvent.selectOptions(picker(), "team:ROL-TEST0003");
    expect(picker().value).toBe("team:ROL-TEST0003");
    expect(box("Venues", "Edit").checked).toBe(false);
  });

  it("asks before a link or closing the tab, only while unsaved", async () => {
    await open();
    const link = screen.getByRole("link", { name: "Team" });
    expect(link.getAttribute("href")).toBe(adminRoutes.team);
    const leaves = () =>
      link.dispatchEvent(
        new MouseEvent("click", { bubbles: true, cancelable: true }),
      );
    const closes = () =>
      window.dispatchEvent(new Event("beforeunload", { cancelable: true }));
    expect(closes()).toBe(true);

    await press("Venues", "Edit");
    expect(leaves()).toBe(false);
    expect(confirm).toHaveBeenCalledExactlyOnceWith(copy.leave);
    expect(closes()).toBe(false);

    await press("Venues", "Edit");
    expect(closes()).toBe(true);
  });
});

describe("venue roles", () => {
  const saveVenue = vi.fn<typeof adminApi.saveVenueRolePermissions>();
  beforeEach(() => {
    saveVenue.mockReset();
    saveVenue.mockImplementation(async (_role, permissions) => ({
        ...owner,
        permissions,
      }));
    vi.spyOn(adminApi, "saveVenueRolePermissions").mockImplementation(
      saveVenue,
    );
  });
  async function openOwner() {
    await open();
    await userEvent.selectOptions(picker(), "Venue owner · 42 venues");
  }

  it("are a group of their own, with the venue site's modules", async () => {
    await openOwner();
    expect(
      [...picker().querySelectorAll("optgroup")].map(({ label }) => label),
    ).toEqual([copy.teamGroup, copy.venueGroup]);
    expect(screen.queryByText("Venues")).toBeNull();
    expect(box("Rewards", "Create").checked).toBe(false);
    for (const name of ["View", "Edit"]) {
      const { checked, disabled } = box("Account", name);
      expect([checked, disabled]).toEqual([true, true]);
    }
    expect(screen.getByText(copy.alwaysOn)).toBeTruthy();
    expect(screen.queryByText(copy.needNew)).toBeNull();
  });

  it("asks before changing every venue, and never sends always-on", async () => {
    vi.mocked(adminApi.venueRoles).mockResolvedValue([
      { ...owner, permissions: ["account.view"] },
    ]);
    await openOwner();
    await press("Rewards", "Create");
    await userEvent.click(saveButton());
    expect(confirm).toHaveBeenCalledExactlyOnceWith(copy.confirmVenues);
    expect(saveVenue).not.toHaveBeenCalled();
    expect(box("Rewards", "Create").checked).toBe(true);

    confirm.mockReturnValue(true);
    await userEvent.click(saveButton());
    expect(saveVenue).toHaveBeenCalledExactlyOnceWith("owner", [
      "rewards.create",
      "rewards.view",
    ]);
    expect(save).not.toHaveBeenCalled();
    expect(await screen.findByText(copy.savedVenues)).toBeTruthy();
    expect(saveButton().disabled).toBe(true);
  });

  it("says when the list changed, and reloads when the role is gone", async () => {
    confirm.mockReturnValue(true);
    saveVenue.mockRejectedValueOnce(
      new ApiError(422, "venue_roles.permission_unknown", "API words"),
    );
    await openOwner();
    await press("Rewards", "View");
    await userEvent.click(saveButton());
    expect((await screen.findByRole("alert")).textContent).toBe(
      copy.errors.permissionUnknown,
    );

    saveVenue.mockRejectedValueOnce(
      new ApiError(404, "venue_roles.not_found", "API words"),
    );
    vi.mocked(adminApi.venueRoles).mockResolvedValue([]);
    await userEvent.click(saveButton());
    await waitFor(() => expect(picker().value).toBe("team:ROL-TEST0002"));
    expect(screen.queryByRole("option", { name: /Venue owner/ })).toBeNull();
  });
});
