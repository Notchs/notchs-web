import { beforeEach, describe, expect, it, vi } from "vitest";

import { apiRequest } from "@/shared/lib/api-client";

import { placeMapStops } from "./map-stops";
import { closestFirst, fetchPlaceMap } from "./place-data";

vi.mock("@/shared/lib/api-client", async (original) => ({
  ...(await original<typeof import("@/shared/lib/api-client")>()),
  apiRequest: vi.fn(),
}));

/** Test data only. */
const pin = (
  name: string,
  properties: Record<string, unknown> = {},
  lng = 72.5,
) => ({
  type: "Feature",
  geometry: { type: "Point", coordinates: [lng, 23] },
  properties: {
    venue_code: `VEN-${name}`,
    name,
    slug: name.toLowerCase(),
    category: "cafe",
    area: "Test Area",
    rank: null,
    is_open: true,
    ...properties,
  },
});

const ranked = [1, 2, 3, 4, 5].map((rank) => pin(`Open ${rank}`, { rank }));

const answer = (features: unknown[]) =>
  vi.mocked(apiRequest).mockResolvedValue({
    data: { venues: { type: "FeatureCollection", features } },
  });

const load = () => fetchPlaceMap("test-city", new AbortController().signal);
const names = (map: Awaited<ReturnType<typeof load>>) =>
  map.places.map((place) => place.name);

describe("temporarily closed places", () => {
  beforeEach(() => vi.mocked(apiRequest).mockReset());

  it("come after every open place, in the API's order", async () => {
    answer([
      pin("Turf", { category: "turf_gym" }),
      ...ranked,
      pin("Closed Bar", { category: "bar", is_open: false }),
      pin("Closed Cafe", { is_open: false }),
    ]);
    expect(names(await load())).toEqual([
      ...ranked.map((feature) => feature.properties.name),
      "Turf",
      "Closed Bar",
      "Closed Cafe",
    ]);
  });

  it("stay after the open places when the closest come first", async () => {
    answer([
      pin("Far", {}, 72.9),
      pin("Near", {}, 72.6),
      pin("Closed here", { is_open: false }, 72.5),
    ]);
    const near = closestFirst(await load(), [72.5, 23]);
    expect(names(near)).toEqual(["Near", "Far", "Closed here"]);
  });

  it("never have a rank or count towards showing ranks", async () => {
    answer([...ranked.slice(0, 4), pin("Closed", { rank: 5, is_open: false })]);
    const map = await load();
    expect(map.showRanks).toBe(false);
    expect(map.places.at(-1)).toMatchObject({ isOpen: false, rank: null });
  });

  it("are only the ones the API marks as closed", async () => {
    answer([pin("Older API", { is_open: undefined }), pin("Open")]);
    expect((await load()).places.every((place) => place.isOpen)).toBe(true);
  });

  it("say so to screen readers, with no rank, pill or note", async () => {
    answer([...ranked, pin("Closed", { is_open: false })]);
    const stops = placeMapStops(await load(), "Test City");
    expect(stops.at(-1)).toMatchObject({
      isOpen: false,
      tag: "",
      label: "Closed, Café, Test Area, temporarily closed",
      card: { subtitle: "Café · Test Area", badge: null, note: null },
    });
    expect(stops[0]).toMatchObject({
      isOpen: true,
      tag: "1",
      label: "Open 1, Café, Test Area, ranked #1",
      card: { badge: "#1" },
    });
  });
});
