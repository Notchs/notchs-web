import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "@/shared/lib/api-client";

import { apiProvider } from "./api.provider";

type Call = { url: string; method: string; body: unknown };
let calls: Call[] = [];
let answer: { status: number; payload: unknown } = {
  status: 200,
  payload: { success: true, message: "OK", data: {} },
};

beforeEach(() => {
  calls = [];
  answer = {
    status: 200,
    payload: { success: true, message: "OK", data: {} },
  };
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit = {}) => {
      calls.push({
        url,
        method: init.method ?? "GET",
        body: init.body ? JSON.parse(String(init.body)) : undefined,
      });
      return new Response(JSON.stringify(answer.payload), {
        status: answer.status,
        headers: { "Content-Type": "application/json" },
      });
    }),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const last = () => calls.at(-1);

describe("venue rewards requests", () => {
  it("switches a reward on or off by its reward code", async () => {
    await apiProvider.setRewardOn("RWD-TEST0001", false);
    expect(last()).toEqual({
      url: "/api/v1/venue/rewards/RWD-TEST0001",
      method: "PATCH",
      body: { is_on: false },
    });
  });

  it("suggests a reward with the API's field names", async () => {
    await apiProvider.suggestReward({
      name: "Free Test Bun",
      points: 50,
      cost: 40,
      dailyLimit: null,
      note: "Only before 6 PM",
    });
    expect(last()).toEqual({
      url: "/api/v1/venue/rewards",
      method: "POST",
      body: {
        name: "Free Test Bun",
        points_needed: 50,
        cost_rupees: 40,
        daily_limit: null,
        note: "Only before 6 PM",
      },
    });
  });

  it("sends a turned-down reward again to its own send-again path", async () => {
    await apiProvider.sendRewardAgain("RWD-TEST0002", {
      name: "Free Test Chai",
      points: 30,
      cost: null,
      dailyLimit: 5,
      note: "",
    });
    expect(last()?.url).toBe("/api/v1/venue/rewards/RWD-TEST0002/send-again");
    expect(last()?.method).toBe("POST");
    expect(last()?.body).toMatchObject({ points_needed: 30, daily_limit: 5 });
  });

  it("asks for early access", async () => {
    await apiProvider.requestRewardsAccess();
    expect(last()).toMatchObject({
      url: "/api/v1/venue/rewards/access-request",
      method: "POST",
    });
  });
});

describe("counter requests", () => {
  it("checks a code with a POST body, never in the URL", async () => {
    answer.payload = {
      success: true,
      message: "OK",
      data: { result: "unknown", redemption: null },
    };
    const result = await apiProvider.checkCode("4821");
    expect(result).toEqual({ result: "unknown" });
    expect(last()).toEqual({
      url: "/api/v1/venue/redemptions/check",
      method: "POST",
      body: { code: "4821" },
    });
  });

  it("gives and rejects by the claim's redemption code", async () => {
    await apiProvider.confirmRedemption("RDM-TEST0001");
    expect(last()).toMatchObject({
      url: "/api/v1/venue/redemptions/RDM-TEST0001/give",
      method: "POST",
    });
    await apiProvider.rejectRedemption("RDM-TEST0001", "changed_mind");
    expect(last()).toEqual({
      url: "/api/v1/venue/redemptions/RDM-TEST0001/reject",
      method: "POST",
      body: { reason: "changed_mind" },
    });
  });

  it("can give the same claim twice, as after a retry", async () => {
    await apiProvider.confirmRedemption("RDM-TEST0001");
    await apiProvider.confirmRedemption("RDM-TEST0001");
    expect(calls.filter((call) => call.url.endsWith("/give"))).toHaveLength(2);
  });

  it("passes the API's refusal on with its code", async () => {
    answer = {
      status: 409,
      payload: {
        success: false,
        error: {
          code: "rewards.code_closed",
          message: "This code has already been used.",
        },
      },
    };
    const refusal = await apiProvider
      .confirmRedemption("RDM-TEST0001")
      .catch((error: unknown) => error);
    expect(refusal).toBeInstanceOf(ApiError);
    expect((refusal as ApiError).code).toBe("rewards.code_closed");
  });

  it("puts the waiting codes from the session on the menu badge", async () => {
    answer.payload = {
      success: true,
      message: "OK",
      data: {
        name: "Test Owner",
        email: "owner@test.example",
        role: "owner",
        venue: { name: "Test Cafe", venue_code: "VEN-TEST0001", status: "x" },
        waiting_codes: 2,
      },
    };
    expect((await apiProvider.getSession()).waitingCodes).toBe(2);
    delete (answer.payload as { data: { waiting_codes?: number } }).data
      .waiting_codes;
    expect((await apiProvider.getSession()).waitingCodes).toBe(0);
  });
});
