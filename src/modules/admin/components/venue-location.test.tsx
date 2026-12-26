import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "@/shared/lib/api-client";

import { adminContent } from "../content";
import { adminApi, type AdminVenue, type Paginated } from "../lib/api";
import { adminMe } from "../test-data";
import { AdminVenues } from "./admin-venues";

const copy = adminContent.venues;
const words = copy.location;

let role: "admin" | "reviewer" = "admin";
vi.mock("./admin-gate", () => ({
  useAdmin: () => adminMe(role),
}));

/** Test venues only: never real ones. */
const venue = (change: Partial<AdminVenue>): AdminVenue => ({
  venue_code: "VEN-TEST0001",
  name: "Test Cafe One",
  category: "cafe",
  area: "Test Area",
  status: "counter_live",
  joined_at: "2026-12-01T10:00:00Z",
  counter_paired: true,
  counter_online: true,
  counter_last_seen_at: null,
  total_notchs: 3,
  notchs_last_7_days: 1,
  scans_last_7_days: 0,
  refused_scans_last_7_days: 0,
  latitude: null,
  longitude: null,
  ...change,
});
const unplaced = venue({});
const placed = venue({
  venue_code: "VEN-TEST0002",
  name: "Test Cafe Two",
  latitude: "23.019468",
  longitude: "72.52892",
});
const page = (items: AdminVenue[]): Paginated<AdminVenue> => ({
  items,
  total: items.length,
  page: 1,
  size: 25,
  pages: 1,
});

beforeEach(() => {
  role = "admin";
  vi.spyOn(adminApi, "venues").mockResolvedValue(page([unplaced, placed]));
  vi.spyOn(adminApi, "cities").mockResolvedValue([
    { value: "city-1", label: "Test City" },
  ]);
  vi.spyOn(adminApi, "areas").mockResolvedValue([
    { value: "area-1", label: "Test Area" },
    { value: "area-2", label: "Other Test Area" },
  ]);
});

async function openBox(
  name = "Test Cafe One",
  action: string = copy.setLocation,
) {
  const user = userEvent.setup();
  render(<AdminVenues />);
  const row = (await screen.findByText(name)).closest("tr")!;
  const button = within(row).getByRole("button", { name: action });
  await user.click(button);
  const dialog = screen.getByRole("dialog", { name: words.title(name) });
  return { user, dialog, button };
}

describe("venues list", () => {
  it("marks venues without a position and offers the right action", async () => {
    render(<AdminVenues />);
    const first = (await screen.findByText("Test Cafe One")).closest("tr")!;
    const second = screen.getByText("Test Cafe Two").closest("tr")!;
    expect(within(first).getByText(copy.noLocation)).toBeTruthy();
    expect(within(second).queryByText(copy.noLocation)).toBeNull();
    expect(
      within(first).getByRole("button", { name: copy.setLocation }),
    ).toBeTruthy();
    expect(
      within(second).getByRole("button", { name: copy.changeLocation }),
    ).toBeTruthy();
  });

  it("shows reviewers where venues stand, without the action", async () => {
    role = "reviewer";
    render(<AdminVenues />);
    await screen.findByText("Test Cafe One");
    expect(screen.getByText(copy.noLocation)).toBeTruthy();
    expect(screen.queryByRole("button", { name: copy.setLocation })).toBeNull();
    expect(
      screen.queryByRole("button", { name: copy.changeLocation }),
    ).toBeNull();
  });
});

describe("Set location box", () => {
  it("starts on the link field and shows the current pin", async () => {
    const { dialog } = await openBox("Test Cafe Two", copy.changeLocation);
    await waitFor(() =>
      expect(document.activeElement).toBe(
        within(dialog).getByLabelText(words.link),
      ),
    );
    const pin = within(dialog).getByRole("link", { name: /View on Google Maps/ });
    expect(pin.getAttribute("href")).toBe(
      "https://www.google.com/maps?q=23.019468,72.52892",
    );
    expect(pin.getAttribute("target")).toBe("_blank");
    expect(pin.getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("saves a link, closes, refreshes the list and shows the new pin", async () => {
    const save = vi.spyOn(adminApi, "setVenueLocation").mockResolvedValue({
      venue_code: unplaced.venue_code,
      latitude: "23.019468",
      longitude: "72.52892",
      area: "Test Area",
    });
    const { user, dialog, button } = await openBox();
    await user.type(
      within(dialog).getByLabelText(words.link),
      "https://maps.app.goo.gl/test",
    );
    await user.click(within(dialog).getByRole("button", { name: words.save }));

    expect(save).toHaveBeenCalledWith(unplaced.venue_code, {
      google_maps_url: "https://maps.app.goo.gl/test",
    });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    const status = screen.getByRole("status");
    expect(status.textContent).toContain(words.saved);
    expect(
      within(status)
        .getByRole("link", { name: /View on Google Maps/ })
        .getAttribute("href"),
    ).toBe("https://www.google.com/maps?q=23.019468,72.52892");
    expect(adminApi.venues).toHaveBeenCalledTimes(2);
    await waitFor(() => expect(document.activeElement).toBe(button));
  });

  it("splits pasted coordinates and sends them rounded, never with a link", async () => {
    const save = vi.spyOn(adminApi, "setVenueLocation").mockResolvedValue({
      venue_code: unplaced.venue_code,
      latitude: "23.019468",
      longitude: "72.52892",
      area: null,
    });
    const { user, dialog } = await openBox();
    await user.click(within(dialog).getByLabelText(words.link));
    await user.paste("23.0194684, 72.5289203");

    expect(within(dialog).queryByLabelText(words.link)).toBeNull();
    const latitude = within(dialog).getByLabelText(
      words.latitude,
    ) as HTMLInputElement;
    expect(latitude.value).toBe("23.0194684");
    expect(
      (within(dialog).getByLabelText(words.longitude) as HTMLInputElement)
        .value,
    ).toBe("72.5289203");

    await user.click(within(dialog).getByRole("button", { name: words.save }));
    expect(save).toHaveBeenCalledWith(unplaced.venue_code, {
      latitude: "23.019468",
      longitude: "72.52892",
    });
  });

  it("locks Save while the link is being read", async () => {
    let finish!: () => void;
    vi.spyOn(adminApi, "setVenueLocation").mockImplementation(
      () =>
        new Promise((resolve) => {
          finish = () =>
            resolve({
              venue_code: unplaced.venue_code,
              latitude: "1",
              longitude: "2",
              area: null,
            });
        }),
    );
    const { user, dialog } = await openBox();
    await user.type(
      within(dialog).getByLabelText(words.link),
      "https://maps.app.goo.gl/slow",
    );
    await user.click(within(dialog).getByRole("button", { name: words.save }));
    const saving = within(dialog).getByRole("button", { name: words.saving });
    expect((saving as HTMLButtonElement).disabled).toBe(true);
    await user.click(saving);
    expect(adminApi.setVenueLocation).toHaveBeenCalledTimes(1);
    finish();
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("moves to coordinates when the link has no exact pin, keeping the link", async () => {
    vi.spyOn(adminApi, "setVenueLocation").mockRejectedValue(
      new ApiError(422, "admin.maps_link_unreadable", "No pin", null),
    );
    const { user, dialog } = await openBox();
    await user.type(
      within(dialog).getByLabelText(words.link),
      "https://maps.app.goo.gl/no-pin",
    );
    await user.click(within(dialog).getByRole("button", { name: words.save }));

    const latitude = await within(dialog).findByLabelText(words.latitude);
    expect(latitude.getAttribute("aria-invalid")).toBe("true");
    const said = document.getElementById(
      latitude.getAttribute("aria-describedby")!,
    );
    expect(said?.textContent).toBe(words.messages.unreadableLink);
    expect(within(dialog).getByRole("alert").textContent).toBe(
      words.problems,
    );
    await waitFor(() => expect(document.activeElement).toBe(latitude));

    await user.click(
      within(dialog).getByRole("button", { name: words.useLink }),
    );
    expect(
      (within(dialog).getByLabelText(words.link) as HTMLInputElement).value,
    ).toBe("https://maps.app.goo.gl/no-pin");
  });

  it("puts a wrong area on the area field", async () => {
    const save = vi
      .spyOn(adminApi, "setVenueLocation")
      .mockRejectedValue(
        new ApiError(422, "admin.venue_area_invalid", "Wrong area", null),
      );
    const { user, dialog } = await openBox();
    await user.selectOptions(
      within(dialog).getByLabelText(words.city),
      "city-1",
    );
    const area = within(dialog).getByLabelText(words.area);
    await waitFor(() =>
      expect((area as HTMLSelectElement).disabled).toBe(false),
    );
    await user.selectOptions(area, "area-2");
    await user.click(within(dialog).getByRole("button", { name: words.save }));

    expect(save).toHaveBeenCalledWith(unplaced.venue_code, {
      area_id: "area-2",
    });
    await waitFor(() => expect(area.getAttribute("aria-invalid")).toBe("true"));
    expect(
      document.getElementById(area.getAttribute("aria-describedby")!)
        ?.textContent,
    ).toBe(words.messages.areaInvalid);
    expect(screen.getByRole("dialog")).toBeTruthy();
  });

  it("explains a missing link without calling the API", async () => {
    const save = vi.spyOn(adminApi, "setVenueLocation");
    const { user, dialog } = await openBox();
    await user.type(within(dialog).getByLabelText(words.link), "maps.app.goo.gl/x");
    await user.click(within(dialog).getByRole("button", { name: words.save }));
    expect(save).not.toHaveBeenCalled();
    expect(within(dialog).getByText(words.messages.linkNotHttps)).toBeTruthy();
  });

  it("reports a vanished venue and refreshes the list", async () => {
    vi.spyOn(adminApi, "setVenueLocation").mockRejectedValue(
      new ApiError(404, "admin.venue_not_found", "Gone", null),
    );
    const { user, dialog } = await openBox();
    await user.type(
      within(dialog).getByLabelText(words.link),
      "https://maps.app.goo.gl/gone",
    );
    await user.click(within(dialog).getByRole("button", { name: words.save }));
    await waitFor(() =>
      expect(within(dialog).getByRole("alert").textContent).toBe(
        words.messages.venueNotFound,
      ),
    );
    expect(adminApi.venues).toHaveBeenCalledTimes(2);
  });
});
