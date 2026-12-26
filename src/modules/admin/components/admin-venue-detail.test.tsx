import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { adminRoutes } from "@/config/routes";

import { adminContent } from "../content";
import {
  adminMe,
  venueDetail,
  venueRedemptions,
  venueScans,
} from "../test-data";
import { AdminVenueDetailPage } from "./admin-venue-detail";

const copy = adminContent.venue;
const { login } = copy;
const CODE = "VEN-TEST0001";

let role: "admin" | "reviewer" = "admin";
vi.mock("./admin-gate", () => ({
  useAdmin: () => adminMe(role),
}));

type Answer = { status?: number; code?: string; message?: string; data?: unknown };
let answers: Record<string, Answer>;
let calls: { call: string; body: unknown }[];
const sent = () => calls.filter(({ call }) => !call.startsWith("GET"));

beforeEach(() => {
  role = "admin";
  calls = [];
  answers = {
    [`GET ${CODE}`]: { data: venueDetail },
    [`GET ${CODE}/redemptions`]: { data: venueRedemptions },
    [`GET ${CODE}/scans?range=7d`]: { data: venueScans },
  };
  vi.stubGlobal("confirm", vi.fn(() => true));
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit = {}) => {
      const call = `${init.method ?? "GET"} ${url.replace("/api/v1/admin/venues/", "")}`;
      calls.push({ call, body: init.body && JSON.parse(String(init.body)) });
      const { status = 200, code, message = "OK", data } = answers[call];
      return new Response(
        JSON.stringify(
          status < 400
            ? { success: true, message, data }
            : { success: false, error: { code, message } },
        ),
        { status },
      );
    }),
  );
});
afterEach(() => vi.unstubAllGlobals());

const press = (name: string) =>
  userEvent.click(screen.getByRole("button", { name }));
async function open() {
  render(<AdminVenueDetailPage code={CODE} />);
  await screen.findByRole("heading", { level: 1, name: "Test Cafe" });
}

describe("the page", () => {
  it("shows the venue, why it is paused, and what is missing", async () => {
    await open();
    expect(screen.getByText("Paused")).toBeTruthy();
    expect(screen.getByText("Renovation")).toBeTruthy();
    expect(screen.getByText(copy.location.notOnMap)).toBeTruthy();
    expect(screen.getByText("1,234")).toBeTruthy();
    expect(screen.getByText("1 Mar 2027")).toBeTruthy();
    expect(screen.getByText(copy.counter.none)).toBeTruthy();
    expect(screen.getByText("••••••1234")).toBeTruthy();
    expect(
      screen.getByRole("link", { name: copy.history.open }).getAttribute("href"),
    ).toBe(`${adminRoutes.auditLog}?about=${CODE}`);
  });

  it("shows a reviewer the same, with nothing to change", async () => {
    role = "reviewer";
    await open();
    expect(screen.getByText("owner@test.example")).toBeTruthy();
    expect(screen.queryAllByRole("button")).toEqual([]);
    expect(screen.queryByText(copy.history.open)).toBeNull();
  });

  it.each([
    [404, "admin.venue_not_found"],
    [422, "validation_error"],
  ])("says when there is no such venue (%i)", async (status, code) => {
    answers[`GET ${CODE}`] = { status, code };
    render(<AdminVenueDetailPage code={CODE} />);
    expect(await screen.findByText("Venue not found")).toBeTruthy();
  });
});

describe("editing", () => {
  it("sends only what changed and shows the answer", async () => {
    answers[`PATCH ${CODE}`] = {
      data: {
        ...venueDetail,
        profile: { ...venueDetail.profile, name: "Better Cafe" },
      },
    };
    await open();
    await press(copy.edit);
    // The kind of place is only text.
    expect(screen.queryByLabelText(copy.details.category)).toBeNull();
    const name = screen.getByLabelText(copy.details.name);
    await userEvent.clear(name);
    await userEvent.type(name, " Better Cafe ");
    await userEvent.selectOptions(
      screen.getByLabelText(copy.location.area),
      "New Town",
    );
    await userEvent.click(screen.getByLabelText("Parking"));
    await press(copy.form.save);
    expect(
      await screen.findByRole("heading", { level: 1, name: "Better Cafe" }),
    ).toBeTruthy();
    expect(screen.getByText("Saved.")).toBeTruthy();
    expect(sent()).toEqual([
      {
        call: `PATCH ${CODE}`,
        body: {
          name: "Better Cafe",
          area_id: "area-2",
          amenities: ["Parking", "Wi-Fi"],
        },
      },
    ]);
  });

  it("keeps a day's later openings when its first one changes", async () => {
    answers[`PATCH ${CODE}`] = { data: venueDetail };
    await open();
    await press(copy.edit);
    const opens = screen.getByLabelText(copy.form.opens("Mon"));
    await userEvent.clear(opens);
    await userEvent.type(opens, "08:30");
    await press(copy.form.save);
    await waitFor(() => expect(sent()).toHaveLength(1));
    expect(sent()[0].body).toEqual({
      opening_hours: {
        mon: [
          ["08:30", "13:00"],
          ["17:00", "23:00"],
        ],
        tue: [["10:00", "22:00"]],
      },
    });
  });

  it("sends nothing when nothing changed", async () => {
    await open();
    await press(copy.edit);
    await press(copy.form.save);
    expect(screen.queryByText(copy.form.save)).toBeNull();
    expect(sent()).toEqual([]);
  });

  it("checks what changed before sending", async () => {
    await open();
    await press(copy.edit);
    await userEvent.type(screen.getByLabelText(copy.details.menu), "menu");
    await userEvent.type(screen.getByLabelText(copy.details.phone), "123");
    await userEvent.clear(screen.getByLabelText(copy.details.name));
    await press(copy.form.save);
    const { errors } = copy.form;
    for (const text of [errors.url, errors.phoneFormat, errors.name])
      expect(screen.getByText(text)).toBeTruthy();
    expect(sent()).toEqual([]);
  });

  it("explains an area of another city and keeps the form", async () => {
    answers[`PATCH ${CODE}`] = {
      status: 400,
      code: "venues.location_invalid",
      message: "Other words",
    };
    await open();
    await press(copy.edit);
    await userEvent.type(screen.getByLabelText(copy.details.landmark), "Lake");
    await press(copy.form.save);
    expect(
      await screen.findByText("That area isn't in this venue's city."),
    ).toBeTruthy();
    expect(
      screen.getByLabelText<HTMLInputElement>(copy.details.landmark).value,
    ).toBe("Lake");
  });
});

describe("helping the owner log in", () => {
  it.each([
    [
      login.sendLink,
      "send-link",
      "Email owner@test.example a new link to set their password? Older links stop working.",
    ],
    [
      login.signOut,
      "sign-out",
      "Log Test Owner out on every phone and computer? They'll need their password to log in again.",
    ],
  ])("%s asks first, then shows the answer", async (button, path, question) => {
    const call = `POST ${CODE}/owner/${path}`;
    answers[call] = { message: "The API says done." };
    await open();
    vi.mocked(window.confirm).mockReturnValueOnce(false);
    await press(button);
    expect(window.confirm).toHaveBeenLastCalledWith(question);
    expect(sent()).toEqual([]);
    await press(button);
    expect(await screen.findByText("The API says done.")).toBeTruthy();
    expect(sent().map((made) => made.call)).toEqual([call]);
  });

  it("says when the login is turned off", async () => {
    answers[`POST ${CODE}/owner/send-link`] = {
      status: 409,
      code: "admin.venue_login_disabled",
      message: "Other words",
    };
    await open();
    await press(login.sendLink);
    expect(await screen.findByText("This login is turned off.")).toBeTruthy();
  });

  it.each([
    [true, "Unblocked. They can try again now."],
    [false, "They weren't blocked."],
  ])("unblock, was blocked: %s", async (was_blocked, message) => {
    answers[`POST ${CODE}/owner/unblock`] = { data: { was_blocked } };
    await open();
    await press(login.unblock);
    expect(await screen.findByText(message)).toBeTruthy();
  });

  it("fixes the email and loads the venue again", async () => {
    answers[`PUT ${CODE}/owner/email`] = { message: "Saved. New address." };
    await open();
    await press(login.fixEmail);
    expect(screen.getByText(login.fixEmailWarning)).toBeTruthy();
    await userEvent.type(
      screen.getByLabelText(login.newEmail),
      "right@test.example{Enter}",
    );
    expect(await screen.findByText("Saved. New address.")).toBeTruthy();
    expect(screen.queryByLabelText(login.newEmail)).toBeNull();
    await waitFor(() =>
      expect(calls.map(({ call }) => call)).toEqual([
        `GET ${CODE}`,
        `GET ${CODE}/redemptions`,
        `GET ${CODE}/scans?range=7d`,
        `PUT ${CODE}/owner/email`,
        `GET ${CODE}`,
      ]),
    );
    expect(sent()[0].body).toEqual({ email: "right@test.example" });
  });

  it.each([
    [409, "auth.email_taken", "Another venue login already uses this email."],
    [422, "auth.email_unchanged", "That's already their email."],
    [422, "auth.email_not_allowed", "Please use a permanent email address."],
    [422, "validation_error", "Enter a valid email."],
  ])("email refused: %i %s", async (status, code, message) => {
    answers[`PUT ${CODE}/owner/email`] = { status, code };
    await open();
    await press(login.fixEmail);
    await userEvent.type(
      screen.getByLabelText(login.newEmail),
      "x@test.example{Enter}",
    );
    expect(await screen.findByText(message)).toBeTruthy();
    expect(screen.getByLabelText(login.newEmail)).toBeTruthy();
  });
});
