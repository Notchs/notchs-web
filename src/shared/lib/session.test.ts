import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { onSessionEnd, sessionRequest, type SessionEnd } from "./session";

type Answer = { status: number; code?: string } | "offline";

/** Answers each path with its list in turn; the last answer repeats. */
function api(answers: Record<string, Answer[]>) {
  const calls: string[] = [];
  const fetcher = vi.fn(async (url: string) => {
    const path = url.replace("/api/v1", "");
    calls.push(path);
    const list = answers[path];
    const answer = list.length > 1 ? list.shift()! : list[0];
    if (answer === "offline") throw new TypeError("Failed to fetch");
    const { status, code } = answer;
    return new Response(
      JSON.stringify(
        status < 400
          ? { success: true, message: "OK", data: 1 }
          : { success: false, error: { code, message: "No" } },
      ),
      { status },
    );
  });
  vi.stubGlobal("fetch", fetcher);
  return calls;
}

const OK = { status: 200 };
const REFUSED = { status: 401, code: "auth.not_authenticated" };
const EXPIRED = { status: 401, code: "auth.session_expired" };
const REFRESH = "/auth/admin/refresh";

const ends: SessionEnd[] = [];
let stop = () => {};
beforeEach(() => {
  ends.length = 0;
  stop = onSessionEnd("admin", (end) => ends.push(end));
});
afterEach(() => {
  stop();
  vi.unstubAllGlobals();
});

const request = sessionRequest("admin");

describe("sessionRequest", () => {
  it("doesn't renew the login when a call works", async () => {
    const calls = api({ "/x": [OK] });
    await request("/x");
    expect(calls).toEqual(["/x"]);
  });

  it("renews once on a 401 and sends the call again", async () => {
    const calls = api({ "/x": [REFUSED, OK], [REFRESH]: [OK] });
    await expect(request("/x")).resolves.toMatchObject({ data: 1 });
    expect(calls).toEqual(["/x", REFRESH, "/x"]);
    expect(ends).toEqual([]);
  });

  it("shares one renewal between calls made together", async () => {
    const calls = api({
      "/x": [REFUSED, OK],
      "/y": [REFUSED, OK],
      [REFRESH]: [OK],
    });
    await Promise.all([request("/x"), request("/y")]);
    expect(calls.filter((call) => call === REFRESH)).toHaveLength(1);
  });

  it.each([
    ["an automatic logout", EXPIRED, true],
    ["any other 401", REFUSED, false],
  ])("ends the login after %s, without retrying", async (_, answer, expired) => {
    const calls = api({ "/x": [REFUSED], [REFRESH]: [answer] });
    await expect(request("/x")).rejects.toMatchObject({ code: answer.code });
    expect(calls).toEqual(["/x", REFRESH]);
    expect(ends).toEqual([{ expired }]);
  });

  it("ends the login when a renewed call is still refused", async () => {
    const calls = api({ "/x": [REFUSED], [REFRESH]: [OK] });
    await expect(request("/x")).rejects.toMatchObject({ status: 401 });
    expect(calls).toEqual(["/x", REFRESH, "/x"]);
    expect(ends).toEqual([{ expired: false }]);
  });

  it.each<[string, Answer]>([
    ["no connection", "offline"],
    ["a server fault", { status: 503, code: "x" }],
  ])("keeps the login when renewing fails with %s", async (_, answer) => {
    api({ "/x": [REFUSED], [REFRESH]: [answer] });
    await expect(request("/x")).rejects.not.toMatchObject({ status: 401 });
    expect(ends).toEqual([]);
  });

  it("never renews for a refused login", async () => {
    const calls = api({ "/admin/auth/login": [REFUSED] });
    await expect(request("/admin/auth/login")).rejects.toThrow();
    expect(calls).toEqual(["/admin/auth/login"]);
    expect(ends).toEqual([]);
  });

  it("tells only the app whose login ended", async () => {
    api({ "/x": [REFUSED], "/auth/venue/refresh": [EXPIRED] });
    await expect(sessionRequest("venue")("/x")).rejects.toThrow();
    expect(ends).toEqual([]);
  });

  it("renews in one tab at a time", async () => {
    const lock = vi.fn((_name: string, task: () => unknown) => task());
    vi.stubGlobal("navigator", { locks: { request: lock } });
    api({ "/x": [REFUSED, OK], [REFRESH]: [OK] });
    await request("/x");
    expect(lock.mock.calls.map(([name]) => name)).toEqual([
      "notchs-renew-admin",
    ]);
  });
});
