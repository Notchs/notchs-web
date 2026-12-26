import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { mapContent } from "../content";
import { placeMapStops } from "../lib/map-stops";
import type { Place } from "../lib/place-data";
import { PulseMap } from "./pulse-map";
import { stopPinClass } from "./stop-pin";

vi.mock("./landing-provider", () => ({
  useLanding: () => ({ openAccess: vi.fn() }),
}));

/** Test data only. */
const place = (name: string, isOpen: boolean): Place => ({
  code: `VEN-${name}`,
  name,
  area: "Test Area",
  category: "cafe",
  isCafe: true,
  lngLat: [72.57, 23.02],
  rank: null,
  isOpen,
});

describe("PulseMap with a temporarily closed place", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        observe() {}
        disconnect() {}
      },
    );
    render(
      <PulseMap
        stops={placeMapStops(
          {
            places: [place("Open Cafe", true), place("Closed Cafe", false)],
            showRanks: true,
          },
          "Test City",
        )}
        center={null}
        mapAlt="Test map"
        notice={null}
      />,
    );
  });

  it("labels only the closed place in the list", () => {
    const open = screen.getByRole("button", { name: /Open Cafe/ });
    const closed = screen.getByRole("button", { name: /Closed Cafe/ });
    expect(open.textContent).not.toContain(mapContent.closed);
    expect(closed.textContent).toContain(mapContent.closed);
  });

  it("swaps the card's button for a plain note", async () => {
    expect(screen.getByRole("button", { name: mapContent.cta })).toBeTruthy();
    expect(screen.queryByText(mapContent.closedNote)).toBeNull();

    await userEvent.click(screen.getByRole("button", { name: /Closed Cafe/ }));

    expect(screen.queryByRole("button", { name: mapContent.cta })).toBeNull();
    expect(screen.getByText(mapContent.closedNote)).toBeTruthy();
    // Once in the list, once on the card.
    expect(screen.getAllByText(mapContent.closed)).toHaveLength(2);
    expect(screen.queryByText("New on Notchs")).toBeNull();
  });

  it("greys the pin, whatever the kind of place", () => {
    for (const isCafe of [true, false]) {
      const pin = stopPinClass({ isCafe, isOpen: false }, false);
      expect(pin).toContain("bg-stone");
      expect(pin).not.toContain("bg-volt");
    }
  });
});
