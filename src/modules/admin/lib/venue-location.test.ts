import { describe, expect, it } from "vitest";

import { ApiError } from "@/shared/lib/api-client";

import { adminContent } from "../content";
import {
  buildLocationRequest,
  explainLocationError,
  googleMapsPinUrl,
  roundCoordinate,
  splitCoordinates,
  type LocationDraft,
} from "./venue-location";

const messages = adminContent.venues.location.messages;
const draft = (change: Partial<LocationDraft>): LocationDraft => ({
  mode: "link",
  link: "",
  latitude: "",
  longitude: "",
  areaId: "",
  ...change,
});
const build = (change: Partial<LocationDraft>) =>
  buildLocationRequest(draft(change), messages);

describe("splitCoordinates", () => {
  it("splits what Google copies for a dropped pin", () => {
    expect(splitCoordinates("23.0194684, 72.5289203")).toEqual({
      latitude: "23.0194684",
      longitude: "72.5289203",
    });
    expect(splitCoordinates("  -33.8688,151.2093 ")).toEqual({
      latitude: "-33.8688",
      longitude: "151.2093",
    });
    expect(splitCoordinates("23.01 72.52")).toEqual({
      latitude: "23.01",
      longitude: "72.52",
    });
  });

  it("leaves links and half-typed numbers alone", () => {
    expect(splitCoordinates("https://maps.app.goo.gl/abc")).toBeNull();
    expect(splitCoordinates("23.0194684")).toBeNull();
    expect(splitCoordinates("23.01,")).toBeNull();
    expect(splitCoordinates("1,2,3")).toBeNull();
  });
});

describe("roundCoordinate", () => {
  it("keeps at most 6 decimals, rounding half away from zero", () => {
    expect(roundCoordinate("23.0194684")).toBe("23.019468");
    expect(roundCoordinate("23.0194685")).toBe("23.019469");
    expect(roundCoordinate("-23.0194685")).toBe("-23.019469");
    expect(roundCoordinate("72.9999996")).toBe("73");
    expect(roundCoordinate("23.5")).toBe("23.5");
    expect(roundCoordinate(" 72 ")).toBe("72");
    expect(roundCoordinate("-0.0000001")).toBe("0");
  });

  it("refuses anything that isn't a number", () => {
    for (const text of ["", "abc", "23,5", "1e3", "--1", "."]) {
      expect(roundCoordinate(text)).toBeNull();
    }
  });
});

describe("buildLocationRequest", () => {
  it("sends the link alone", () => {
    expect(build({ link: " https://maps.app.goo.gl/abc " })).toEqual({
      request: { google_maps_url: "https://maps.app.goo.gl/abc" },
    });
  });

  it("sends rounded coordinates alone", () => {
    expect(
      build({
        mode: "coordinates",
        latitude: "23.0194684",
        longitude: "72.5289203",
        link: "https://maps.app.goo.gl/left-over",
      }),
    ).toEqual({ request: { latitude: "23.019468", longitude: "72.52892" } });
  });

  it("never sends both, whatever was typed before", () => {
    const both = [
      draft({ link: "https://maps.app.goo.gl/x", latitude: "1", longitude: "2" }),
      draft({
        mode: "coordinates",
        link: "https://maps.app.goo.gl/x",
        latitude: "1",
        longitude: "2",
      }),
    ];
    for (const typed of both) {
      const built = buildLocationRequest(typed, messages);
      if (!("request" in built)) throw new Error("expected a request");
      const keys = Object.keys(built.request);
      expect(keys.includes("google_maps_url") && keys.includes("latitude")).toBe(
        false,
      );
    }
  });

  it("adds the area when one is picked, and can send it alone", () => {
    expect(build({ link: "https://maps.app.goo.gl/a", areaId: "a1" })).toEqual({
      request: { google_maps_url: "https://maps.app.goo.gl/a", area_id: "a1" },
    });
    expect(build({ areaId: "a1" })).toEqual({ request: { area_id: "a1" } });
    expect(build({ mode: "coordinates", areaId: "a1" })).toEqual({
      request: { area_id: "a1" },
    });
  });

  it("checks the link", () => {
    expect(build({})).toEqual({ errors: { link: messages.linkRequired } });
    expect(build({ link: "http://maps.app.goo.gl/a" })).toEqual({
      errors: { link: messages.linkNotHttps },
    });
    expect(build({ link: `https://${"a".repeat(500)}` })).toEqual({
      errors: { link: messages.linkTooLong },
    });
  });

  it("checks both coordinates and their ranges", () => {
    expect(build({ mode: "coordinates", latitude: "23" })).toEqual({
      errors: { longitude: messages.longitudeRequired },
    });
    expect(
      build({ mode: "coordinates", latitude: "90.000001", longitude: "-181" }),
    ).toEqual({
      errors: {
        latitude: messages.latitudeRange,
        longitude: messages.longitudeRange,
      },
    });
    expect(
      build({ mode: "coordinates", latitude: "-90", longitude: "180" }),
    ).toEqual({ request: { latitude: "-90", longitude: "180" } });
    expect(
      build({ mode: "coordinates", latitude: "north", longitude: "72" }),
    ).toEqual({ errors: { latitude: messages.notANumber } });
  });
});

describe("explainLocationError", () => {
  const api = (status: number, code: string, details?: unknown) =>
    new ApiError(status, code, "From the API", details);

  it("moves to the coordinates when the link has no exact pin", () => {
    expect(
      explainLocationError(api(422, "admin.maps_link_unreadable"), messages),
    ).toEqual({
      errors: { latitude: messages.unreadableLink },
      switchToCoordinates: true,
    });
  });

  it("puts each known refusal in its place", () => {
    expect(
      explainLocationError(api(422, "admin.venue_area_invalid"), messages),
    ).toEqual({ errors: { area: messages.areaInvalid } });
    expect(
      explainLocationError(api(404, "admin.venue_not_found"), messages),
    ).toEqual({ errors: { form: messages.venueNotFound }, venueGone: true });
    for (const code of ["admin.permission_denied", "auth.admin_role_required"]) {
      expect(explainLocationError(api(403, code), messages)).toEqual({
        errors: { form: messages.denied },
      });
    }
  });

  it("shows other 422s on the matching field", () => {
    const details = [
      {
        loc: ["body", "google_maps_url"],
        msg: "Value error, This is not a Google Maps link",
        type: "value_error",
      },
    ];
    expect(
      explainLocationError(api(422, "validation_error", details), messages),
    ).toEqual({ errors: { link: "This is not a Google Maps link" } });
    expect(
      explainLocationError(api(422, "validation_error", []), messages),
    ).toEqual({ errors: { form: "From the API" } });
  });

  it("never shows a server error's own text", () => {
    expect(explainLocationError(api(500, "x"), messages)).toEqual({
      errors: { form: messages.failed },
    });
    expect(explainLocationError(new TypeError("fetch"), messages)).toEqual({
      errors: { form: messages.failed },
    });
  });
});

it("links to the pin and nothing else", () => {
  expect(googleMapsPinUrl("23.019468", "72.52892")).toBe(
    "https://www.google.com/maps?q=23.019468,72.52892",
  );
});
