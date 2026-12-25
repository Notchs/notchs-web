import { act } from "@testing-library/react";
import { vi } from "vitest";

/**
 * Answers the API's paths with test data and lists every call made, so a test
 * can say exactly which ones a page needs. A path not listed answers 404.
 */
export function fakeApi(answers: Record<string, unknown>) {
  const calls: string[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit = {}) => {
      const path = url.replace("/api/v1", "");
      calls.push(`${init.method ?? "GET"} ${path}`);
      const [route] = path.split("?");
      const isKnown = route in answers;
      return new Response(
        JSON.stringify(
          isKnown
            ? { success: true, message: "OK", data: answers[route] }
            : { success: false, error: { code: "test.none", message: "None" } },
        ),
        { status: isKnown ? 200 : 404 },
      );
    }),
  );
  return calls;
}

/** Waits until a page has stopped asking for things; its calls, sorted. */
export async function settled(calls: string[]) {
  let before = -1;
  while (before !== calls.length) {
    before = calls.length;
    // Its own act() each time: the page only draws an answer once act() ends.
    for (let round = 0; round < 3; round += 1) {
      await act(() => new Promise<void>((done) => setTimeout(done, 20)));
    }
  }
  return [...calls].sort();
}
