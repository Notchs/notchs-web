import { describe, expect, it } from "vitest";

import { ApiError, userMessage } from "./api-client";

const FALLBACK = "That didn't go through.";

describe("userMessage", () => {
  it("shows the API's own words for a refusal", () => {
    const error = new ApiError(
      409,
      "rewards.notch_today_needed",
      "Get your Notch here today first, then claim at the counter.",
    );
    expect(userMessage(error, FALLBACK)).toBe(
      "Get your Notch here today first, then claim at the counter.",
    );
  });

  it("shows a validator's sentence, without pydantic's prefix", () => {
    const error = new ApiError(
      422,
      "validation_error",
      "Request validation failed.",
      [{ loc: ["body", "name"], msg: "Value error, Name the item customers will get.", type: "value_error" }],
    );
    expect(userMessage(error, FALLBACK)).toBe(
      "Name the item customers will get.",
    );
  });

  it("falls back for a validation error that isn't one of the API's sentences", () => {
    const error = new ApiError(
      422,
      "validation_error",
      "Request validation failed.",
      [{ loc: ["body", "code"], msg: "String should match pattern", type: "string_pattern_mismatch" }],
    );
    expect(userMessage(error, FALLBACK)).toBe(FALLBACK);
  });

  it("falls back for server faults, lost logins and network errors", () => {
    expect(userMessage(new ApiError(500, "internal", "Boom"), FALLBACK)).toBe(
      FALLBACK,
    );
    expect(
      userMessage(new ApiError(401, "auth.expired", "Expired"), FALLBACK),
    ).toBe(FALLBACK);
    expect(
      userMessage(new ApiError(404, "http_error", "Not Found"), FALLBACK),
    ).toBe(FALLBACK);
    expect(userMessage(new TypeError("Failed to fetch"), FALLBACK)).toBe(
      FALLBACK,
    );
  });

  it("shows a 503's try-again message", () => {
    const error = new ApiError(
      503,
      "rewards.no_free_code",
      "No code is free right now. Please try again.",
    );
    expect(userMessage(error, FALLBACK)).toBe(
      "No code is free right now. Please try again.",
    );
  });
});
