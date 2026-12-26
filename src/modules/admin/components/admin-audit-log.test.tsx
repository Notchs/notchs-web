import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { adminRoutes } from "@/config/routes";
import { ApiError } from "@/shared/lib/api-client";

import { adminContent } from "../content";
import { adminApi, type AuditLogEntry, type Paginated } from "../lib/api";
import { adminMe } from "../test-data";
import { AdminAuditLog } from "./admin-audit-log";
import { AdminNav } from "./admin-nav";
import { HistoryLink } from "./history-link";
import { PageAccess } from "./page-access";

const copy = adminContent.auditLog;

let role: "admin" | "reviewer" = "admin";
vi.mock("./admin-gate", () => ({
  useAdmin: () => adminMe(role),
}));

let address = "";
const router = { push: vi.fn(), replace: vi.fn() };
vi.mock("next/navigation", () => ({
  usePathname: () => "/admin/audit-log",
  useRouter: () => router,
  useSearchParams: () => new URLSearchParams(address),
}));

/** Test data only. */
const entry = (change: Partial<AuditLogEntry> = {}): AuditLogEntry => ({
  at: "2026-12-25T10:15:00Z",
  action: "venue.status_changed",
  actor: { type: "admin", ref: "ADM-TEST0001", name: "Test Admin" },
  entity_type: "venues",
  entity_ref: "VEN-TEST0001",
  before: { status: "counter_live" },
  after: { status: "paused", status_reason: "Renovation" },
  ip_address: "203.0.113.7",
  request_id: "abc123",
  ...change,
});

const page = (
  items: AuditLogEntry[],
  change: Partial<Paginated<AuditLogEntry>> = {},
): Paginated<AuditLogEntry> => ({
  items,
  total: items.length,
  page: 1,
  size: 20,
  pages: 1,
  ...change,
});

/** The address the page last moved to, as its query values. */
const movedTo = () => {
  const href = String(router.push.mock.lastCall?.[0]);
  expect(href.split("?")[0]).toBe(adminRoutes.auditLog);
  return Object.fromEntries(new URLSearchParams(href.split("?")[1]));
};
const asked = () => vi.mocked(adminApi.auditLogs).mock.lastCall?.[0] ?? {};
const answer = (value: Paginated<AuditLogEntry>) =>
  vi.spyOn(adminApi, "auditLogs").mockResolvedValue(value);
const refuse = (status: number, code = "test.refused") =>
  vi
    .spyOn(adminApi, "auditLogs")
    .mockRejectedValue(new ApiError(status, code, "Refused"));

beforeEach(() => {
  role = "admin";
  address = "";
  router.push.mockReset();
  router.replace.mockReset();
  // Only the clock's date: the timers stay real for the page's loading.
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-25T12:00:00Z") });
  answer(page([entry()]));
  return () => vi.useRealTimers();
});

describe("who can see it", () => {
  it("shows a reviewer no page, no menu link and no History link", () => {
    role = "reviewer";
    render(
      <>
        <AdminNav />
        <PageAccess>
          <AdminAuditLog />
        </PageAccess>
        <HistoryLink about="VEN-TEST0001" />
      </>,
    );
    expect(screen.getByText(adminContent.noAccess)).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Audit log" })).toBeNull();
    expect(screen.queryByText(copy.history)).toBeNull();
    expect(screen.getByRole("link", { name: "Venues" })).toBeTruthy();
    expect(adminApi.auditLogs).not.toHaveBeenCalled();
  });

  it("gives an admin the menu link and History links", () => {
    render(
      <>
        <AdminNav />
        <HistoryLink about="@test.guest" />
      </>,
    );
    expect(
      screen.getByRole("link", { name: "Audit log" }).getAttribute("href"),
    ).toBe(adminRoutes.auditLog);
    expect(
      screen
        .getByRole("link", { name: copy.historyOf("@test.guest") })
        .getAttribute("href"),
    ).toBe(`${adminRoutes.auditLog}?about=%40test.guest`);
  });

  it("shows no access on a 403", async () => {
    refuse(403);
    render(<AdminAuditLog />);
    expect(await screen.findByText(adminContent.noAccess)).toBeTruthy();
    expect(screen.queryByLabelText(copy.actor)).toBeNull();
  });

  it("goes to the admin login on a 401", async () => {
    refuse(401);
    render(<AdminAuditLog />);
    await waitFor(() =>
      expect(router.replace).toHaveBeenCalledWith(adminRoutes.login),
    );
  });
});

describe("filters", () => {
  it("covers the last 30 days by default, in India's time", async () => {
    render(<AdminAuditLog />);
    await screen.findByText("Test Admin");
    expect(asked()).toEqual({
      page: 1,
      size: 20,
      since: "2026-11-24T18:30:00.000Z",
    });
    expect(screen.getByLabelText<HTMLInputElement>(copy.since).value).toBe(
      "2026-11-25",
    );
    expect(screen.getByLabelText<HTMLInputElement>(copy.until).value).toBe(
      "2026-12-25",
    );
  });

  it("reads every filter from the address", async () => {
    address =
      "since=2026-12-01&until=2026-12-02&actor_type=admin&actor=ADM-TEST0001&about=%40test.guest&action=claim.&page=2";
    render(<AdminAuditLog />);
    await screen.findByText("Test Admin");
    expect(asked()).toEqual({
      page: 2,
      size: 20,
      since: "2026-11-30T18:30:00.000Z",
      until: "2026-12-02T18:29:59.999Z",
      actor_type: "admin",
      actor: "ADM-TEST0001",
      about: "@test.guest",
      action: "claim.",
    });
  });

  it("leaves out address values the API would refuse", async () => {
    address =
      "since=2026-02-31&until=soon&actor_type=robot&actor=a+b&about=%3Cb%3E&action=DROP&page=-1";
    render(<AdminAuditLog />);
    await screen.findByText("Test Admin");
    expect(asked()).toEqual({
      page: 1,
      size: 20,
      since: "2026-11-24T18:30:00.000Z",
    });
  });

  it("puts a dropdown in the address straight away, back on page 1", async () => {
    address = "about=VEN-TEST0001&page=3";
    render(<AdminAuditLog />);
    await userEvent.selectOptions(
      screen.getByLabelText(copy.action),
      "Rewards claimed",
    );
    expect(movedTo()).toEqual({
      about: "VEN-TEST0001",
      action: "redemption.",
    });
  });

  it("applies typed text on Enter, trimmed and with a lowercase handle", async () => {
    render(<AdminAuditLog />);
    await userEvent.type(
      screen.getByLabelText(copy.actor),
      " @Test.Guest {Enter}",
    );
    expect(movedTo()).toEqual({ actor: "@test.guest" });
  });

  it("refuses text that is neither a code nor a handle", async () => {
    render(<AdminAuditLog />);
    await userEvent.type(screen.getByLabelText(copy.about), "VEN-12{Enter}");
    expect(screen.getByRole("alert").textContent).toBe(copy.aboutInvalid);
    expect(router.push).not.toHaveBeenCalled();
  });

  it("loads again when Apply changes nothing", async () => {
    render(<AdminAuditLog />);
    await screen.findByText("Test Admin");
    await userEvent.click(screen.getByRole("button", { name: copy.apply }));
    await waitFor(() => expect(adminApi.auditLogs).toHaveBeenCalledTimes(2));
    expect(router.push).not.toHaveBeenCalled();
  });

  it("shows the address's filters after Back", async () => {
    address = "actor=ADM-TEST0001";
    const { rerender } = render(<AdminAuditLog />);
    const box = screen.getByLabelText<HTMLInputElement>(copy.actor);
    expect(box.value).toBe("ADM-TEST0001");
    address = "";
    rerender(<AdminAuditLog />);
    await waitFor(() => expect(box.value).toBe(""));
  });

  it("explains a range the API refuses, and keeps the filters", async () => {
    refuse(422, "audit.range_invalid");
    render(<AdminAuditLog />);
    expect((await screen.findByRole("alert")).textContent).toBe(
      copy.rangeInvalid,
    );
    expect(screen.getByLabelText(copy.since)).toBeTruthy();
  });
});

describe("entries", () => {
  it("shows when, who, what happened and to what", async () => {
    render(<AdminAuditLog />);
    const row = (await screen.findByText("Test Admin")).closest("tr")!;
    expect(row.textContent).toContain("25 Dec");
    expect(row.textContent).toContain("15:45");
    expect(within(row).getByText("Admin")).toBeTruthy();
    expect(within(row).getByText("Venue status changed")).toBeTruthy();
  });

  it("makes codes filter, keeping the other filters", async () => {
    address = "action=venue.&page=2";
    render(<AdminAuditLog />);
    const href = async (name: string) =>
      (await screen.findByRole("link", { name })).getAttribute("href");
    expect(await href("ADM-TEST0001")).toBe(
      `${adminRoutes.auditLog}?actor=ADM-TEST0001&action=venue.`,
    );
    expect(await href("VEN-TEST0001")).toBe(
      `${adminRoutes.auditLog}?about=VEN-TEST0001&action=venue.`,
    );
  });

  it("names people without a name or code, and unknown actions", async () => {
    const nobody = (type: string) => ({ type, ref: null, name: null });
    answer(
      page([
        entry({ actor: nobody("public"), action: "new.thing" }),
        entry({ actor: nobody("user"), entity_ref: null }),
      ]),
    );
    render(<AdminAuditLog />);
    const visitor = (await screen.findByText("new.thing")).closest("tr")!;
    expect(within(visitor).getAllByText("Visitor")).toHaveLength(2);
    const deleted = screen.getByText("Venue status changed").closest("tr")!;
    expect(within(deleted).getAllByText("—")).toHaveLength(2);
  });

  it("opens a row's details from the row and from its button", async () => {
    answer(
      page([
        entry({
          before: null,
          after: {
            changed: ["name", "theme"],
            is_on: true,
            limit: 0,
            place: { city: "Test City", area: null },
          },
          request_id: null,
        }),
      ]),
    );
    render(<AdminAuditLog />);
    await userEvent.click(await screen.findByText("Venue status changed"));
    const details = screen.getByText(copy.after).closest("tr")!;
    for (const text of [
      "Before—",
      "Changed: name, theme",
      "Is on: Yes",
      "Limit: 0",
      "Place: City: Test City, Area: —",
      "IP address: 203.0.113.7",
      "Request id: —",
    ])
      expect(details.textContent).toContain(text);

    const button = screen.getByRole("button", {
      name: copy.detailsOf("Venue status changed"),
    });
    expect(button.getAttribute("aria-expanded")).toBe("true");
    button.focus();
    await userEvent.keyboard("{Enter}");
    expect(screen.queryByText(copy.after)).toBeNull();
  });
});

describe("paging and states", () => {
  it("moves pages in the address, keeping the filters", async () => {
    address = "action=claim.";
    answer(page([entry()], { total: 41, pages: 3 }));
    render(<AdminAuditLog />);
    await userEvent.click(
      await screen.findByRole("button", { name: adminContent.next }),
    );
    expect(movedTo()).toEqual({ action: "claim.", page: "2" });
  });

  it("says when nothing was recorded", async () => {
    answer(page([], { pages: 0 }));
    render(<AdminAuditLog />);
    expect(screen.getByText(adminContent.loading)).toBeTruthy();
    expect(await screen.findByText(copy.empty)).toBeTruthy();
  });

  it("offers another try when loading fails", async () => {
    refuse(500);
    render(<AdminAuditLog />);
    const retry = await screen.findByRole("button", {
      name: adminContent.retry,
    });
    answer(page([entry()]));
    await userEvent.click(retry);
    expect(await screen.findByText("Test Admin")).toBeTruthy();
  });
});
