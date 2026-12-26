import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { settled } from "@/test/fake-api";

import { profileContent } from "../content";
import { PassportShell, ProfileScreen } from "../index";

const copy = profileContent.photo;

vi.mock("next/navigation", () => ({
  usePathname: () => "/passport/profile",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

/** Test data only. */
const OLD = "https://photos.example/old";
const NEW = "https://photos.example/new";
const me = (photo_url: string | null) => ({
  name: "Test Person",
  handle: "test",
  phone: null,
  photo_url,
  city: null,
  area: null,
  is_public: false,
  founding_member_number: null,
  instagram_handle: null,
  show_instagram_to_venues: false,
  member_since: "2026-12-01T00:00:00Z",
  age: {
    birth_date: null,
    age_range: null,
    confirmed_18_plus_at: null,
    consent_text: "Test",
    consent_version: "1",
  },
  totals: { total_notchs: 0, places: 0, points: 0 },
});

type Answer = { status?: number; body: unknown };
const ok = (data: unknown): Answer => ({ body: { success: true, data } });
const refuse = (status: number, code: string, message = "API says no") => ({
  status,
  body: { success: false, error: { code, message } },
});

let calls: string[];
let sent: RequestInit[];
/** Answers in order; the last one repeats. "offline" is no connection. */
let answers: Record<string, (Answer | "offline" | Promise<Answer>)[]>;

beforeEach(() => {
  calls = [];
  sent = [];
  answers = {};
  URL.createObjectURL = () => "blob:preview";
  URL.revokeObjectURL = () => {};
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit = {}) => {
      const call = `${init.method ?? "GET"} ${url.replace("/api/v1", "")}`;
      calls.push(call);
      if (call.endsWith("/me/photo")) sent.push(init);
      const queue = answers[call] ?? [refuse(404, "test.none")];
      const answer = await (queue.length > 1 ? queue.shift()! : queue[0]);
      if (answer === "offline") throw new TypeError("Failed to fetch");
      return new Response(JSON.stringify(answer.body), {
        status: answer.status ?? 200,
      });
    }),
  );
});
afterEach(() => vi.unstubAllGlobals());

async function open(photoUrl: string | null) {
  answers["GET /me"] ??= [ok(me(photoUrl))];
  const view = render(
    <PassportShell>
      <ProfileScreen />
    </PassportShell>,
  );
  await settled(calls);
  return {
    // The picker's `accept` is only a hint, so a test may choose any file.
    user: userEvent.setup({ applyAccept: false }),
    input: view.container.querySelector<HTMLInputElement>("input[type=file]")!,
  };
}

const picture = (type = "image/jpeg", size = 10) =>
  new File([new Uint8Array(size)], "test", { type });
const button = (name: string) => screen.getByRole("button", { name });
const noButton = (name: string) =>
  expect(screen.queryByRole("button", { name })).toBeNull();
const count = (call: string) => calls.filter((made) => made === call).length;
const photo = () => screen.queryByAltText<HTMLImageElement>(copy.alt);

const PUT = "PUT /me/photo";
const DELETE = "DELETE /me/photo";

describe("uploading a photo", () => {
  it.each(["image/jpeg", "image/png", "image/webp"])(
    "sends a %s as the form field `photo` and shows the answer",
    async (type) => {
      const { user, input } = await open(null);
      noButton(copy.remove);
      answers[PUT] = [ok(me(NEW))];
      await user.upload(input, picture(type));
      await user.click(button(copy.use));
      await waitFor(() => expect(photo()?.src).toBe(NEW));

      const form = sent[0].body as FormData;
      expect((form.get("photo") as File).type).toBe(type);
      // The browser adds it, with the boundary.
      expect(new Headers(sent[0].headers).has("Content-Type")).toBe(false);
      expect(count("GET /me")).toBe(1);
      button(copy.remove);
    },
  );

  it.each([
    ["a PDF", picture("application/pdf"), copy.wrongType],
    [
      "over 5 MB",
      picture("image/jpeg", 5 * 1024 * 1024 + 1),
      "Upload a picture of up to 5 MB.",
    ],
  ])("refuses %s without sending it", async (_name, file, message) => {
    const { user, input } = await open(null);
    await user.upload(input, file);
    expect(screen.getByRole("alert").textContent).toBe(message);
    expect(count(PUT)).toBe(0);
  });

  it("accepts exactly 5 MB", async () => {
    const { user, input } = await open(null);
    await user.upload(input, picture("image/jpeg", 5 * 1024 * 1024));
    button(copy.use);
  });

  it("a double click sends it once, with the buttons off meanwhile", async () => {
    const { user, input } = await open(null);
    let answer: (value: Answer) => void = () => {};
    answers[PUT] = [new Promise<Answer>((resolve) => (answer = resolve))];
    await user.upload(input, picture());
    await user.dblClick(button(copy.use));
    expect(button(copy.uploading)).toHaveProperty("disabled", true);
    expect(button(copy.cancel)).toHaveProperty("disabled", true);
    answer(ok(me(NEW)));
    await waitFor(() => expect(photo()?.src).toBe(NEW));
    expect(count(PUT)).toBe(1);
  });

  it.each<[number, string, string, string]>([
    [413, "request_too_large", "Upload a picture of up to 5 MB.", copy.change],
    [422, "passport.photo_invalid", "API says no", copy.change],
    [422, "validation_error", copy.failed, copy.change],
    [429, "passport.photo_rate_limited", "API says no", copy.use],
    [429, "rate_limited", "API says no", copy.use],
    [
      503,
      "passport.photo_storage_not_configured",
      "API says no",
      copy.change,
    ],
    [503, "passport.photo_storage_failed", "API says no", copy.retry],
  ])("%i %s: says why and what's next", async (status, code, text, next) => {
    const { user, input } = await open(OLD);
    answers[PUT] = [refuse(status, code)];
    await user.upload(input, picture());
    await user.click(button(copy.use));
    expect((await screen.findByRole("alert")).textContent).toBe(text);
    button(next);
    if (next !== copy.retry) noButton(copy.retry);
    // The old photo is kept.
    if (next === copy.change) expect(photo()?.src).toBe(OLD);
    else {
      await user.click(button(copy.cancel));
      expect(photo()?.src).toBe(OLD);
      expect(screen.queryByRole("alert")).toBeNull();
    }
  });

  it("no connection: Try again sends the same picture", async () => {
    const { user, input } = await open(null);
    answers[PUT] = ["offline", ok(me(NEW))];
    await user.upload(input, picture());
    await user.click(button(copy.use));
    expect((await screen.findByRole("alert")).textContent).toBe(copy.failed);
    await user.click(button(copy.retry));
    await waitFor(() => expect(photo()?.src).toBe(NEW));
    expect(screen.queryByRole("alert")).toBeNull();
    expect(count(PUT)).toBe(2);
  });
});

describe("removing the photo", () => {
  it("asks first, then shows the initials", async () => {
    const { user } = await open(OLD);
    answers[DELETE] = [ok(me(null))];
    await user.click(button(copy.remove));
    expect(count(DELETE)).toBe(0);
    await user.click(button(copy.removeYes));
    await waitFor(() => expect(photo()).toBeNull());
    expect(sent[0].body).toBeUndefined();
    noButton(copy.remove);
    button(copy.add);
  });

  it("Cancel keeps it", async () => {
    const { user } = await open(OLD);
    await user.click(button(copy.remove));
    await user.click(button(copy.cancel));
    expect(photo()?.src).toBe(OLD);
    expect(count(DELETE)).toBe(0);
  });

  it("a failure keeps the photo and offers Try again", async () => {
    const { user } = await open(OLD);
    answers[DELETE] = [
      refuse(503, "passport.photo_storage_failed"),
      "offline",
      ok(me(null)),
    ];
    await user.click(button(copy.remove));
    await user.click(button(copy.removeYes));
    expect((await screen.findByRole("alert")).textContent).toBe("API says no");
    expect(photo()?.src).toBe(OLD);
    await user.click(button(copy.retry));
    await waitFor(() =>
      expect(screen.getByRole("alert").textContent).toBe(copy.removeFailed),
    );
    await user.click(button(copy.retry));
    await waitFor(() => expect(photo()).toBeNull());
  });
});

describe("a photo link that stops working", () => {
  it("gets one fresh link, then the initials", async () => {
    answers["GET /me"] = [ok(me(OLD)), ok(me(NEW))];
    await open(OLD);
    fireEvent.error(photo()!);
    await waitFor(() => expect(photo()?.src).toBe(NEW));
    fireEvent.error(photo()!);
    await settled(calls);
    expect(photo()).toBeNull();
    expect(count("GET /me")).toBe(2);
  });

  it("keeps the page when the fresh link can't be fetched", async () => {
    answers["GET /me"] = [ok(me(OLD)), "offline"];
    await open(OLD);
    fireEvent.error(photo()!);
    await settled(calls);
    expect(count("GET /me")).toBe(2);
    expect(photo()).toBeNull();
    button(copy.change);
  });

  it("a late fresh link doesn't bring back a removed photo", async () => {
    let late: (value: Answer) => void = () => {};
    answers["GET /me"] = [
      ok(me(OLD)),
      new Promise<Answer>((resolve) => (late = resolve)),
    ];
    answers[DELETE] = [ok(me(null))];
    const { user } = await open(OLD);
    fireEvent.error(photo()!);
    await user.click(button(copy.remove));
    await user.click(button(copy.removeYes));
    await screen.findByRole("button", { name: copy.add });
    late(ok(me(NEW)));
    await settled(calls);
    expect(photo()).toBeNull();
    noButton(copy.remove);
  });
});
