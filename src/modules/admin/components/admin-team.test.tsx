import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { adminContent } from "../content";
import { adminApi, type AdminAccount, type AdminRole } from "../lib/api";
import { adminMe } from "../test-data";
import { AdminTeam } from "./admin-team";

const copy = adminContent.team;

vi.mock("./admin-gate", () => ({ useAdmin: () => adminMe() }));

/** Test data only. */
const role = (code: string, name: string): AdminRole => ({
  admin_role_code: code,
  name,
  description: null,
  is_locked: name === "Admin",
  member_count: 1,
  permissions: [],
});
const account = (over: Partial<AdminAccount>): AdminAccount => ({
  id: "1",
  admin_user_code: "ADM-TEST0001",
  name: "Test Person",
  email: "t@test.example",
  role_code: "ROL-TEST0001",
  role_name: "Admin",
  is_active: true,
  has_password: true,
  last_login_at: null,
  created_at: "2026-12-01T08:00:00Z",
  ...over,
});

beforeEach(() => {
  vi.spyOn(adminApi, "roles").mockResolvedValue([
    role("ROL-TEST0001", "Admin"),
    role("ROL-TEST0002", "Reviewer"),
    role("ROL-TEST0003", "Support"),
  ]);
  vi.spyOn(adminApi, "admins").mockResolvedValue([
    account({}),
    account({
      id: "2",
      admin_user_code: "ADM-TEST0002",
      name: "Test Helper",
      email: "h@test.example",
      role_code: "ROL-TEST0003",
      role_name: "Support",
    }),
  ]);
  vi.spyOn(adminApi, "addAdmin").mockResolvedValue();
  vi.spyOn(adminApi, "updateAdmin").mockResolvedValue();
});

describe("AdminTeam", () => {
  it("shows each person's role; your own can't be changed", async () => {
    render(<AdminTeam />);
    const mine = (await screen.findByText("Test Person")).closest("tr")!;
    expect(within(mine).getByText("Admin")).toBeTruthy();
    expect(within(mine).queryByRole("combobox")).toBeNull();
    const theirs = screen.getByLabelText<HTMLSelectElement>(
      `${copy.role}: Test Helper`,
    );
    expect(theirs.selectedOptions[0].textContent).toBe("Support");
    expect(theirs.options).toHaveLength(3);
  });

  it("changes a role by its code", async () => {
    render(<AdminTeam />);
    await userEvent.selectOptions(
      await screen.findByLabelText(`${copy.role}: Test Helper`),
      "Reviewer",
    );
    expect(adminApi.updateAdmin).toHaveBeenCalledExactlyOnceWith(
      "ADM-TEST0002",
      { role_code: "ROL-TEST0002" },
    );
  });

  it("invites with any role, once one is chosen", async () => {
    render(<AdminTeam />);
    await screen.findByText("Test Helper");
    await userEvent.type(screen.getByLabelText(copy.name), "New Person");
    await userEvent.type(screen.getByLabelText(copy.email), "n@test.example");
    const add = screen.getByRole("button", { name: copy.add });
    await userEvent.click(add);
    expect(adminApi.addAdmin).not.toHaveBeenCalled();
    await userEvent.selectOptions(screen.getByLabelText(copy.role), "Support");
    await userEvent.click(add);
    expect(adminApi.addAdmin).toHaveBeenCalledExactlyOnceWith(
      "New Person",
      "n@test.example",
      "ROL-TEST0003",
    );
  });
});
