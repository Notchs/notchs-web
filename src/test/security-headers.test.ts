import { afterEach, describe, expect, it, vi } from "vitest";

/** The headers next.config.ts puts on every page, for one kind of build. */
async function pageHeaders(siteAccess: "public" | "team") {
  vi.stubEnv("SITE_ACCESS", siteAccess);
  vi.resetModules();
  const { default: config } = await import("../../next.config");
  const rules = (await config.headers?.()) ?? [];
  return rules
    .filter((rule) => rule.source === "/:path*")
    .flatMap((rule) => rule.headers);
}

afterEach(() => vi.unstubAllEnvs());

describe("security headers", () => {
  it.each(["public", "team"] as const)(
    "sends https-only and nosniff once on every page of a %s build",
    async (siteAccess) => {
      const headers = await pageHeaders(siteAccess);
      const values = (name: string) =>
        headers.filter(({ key }) => key === name).map(({ value }) => value);

      expect(values("Strict-Transport-Security")).toEqual(["max-age=31536000"]);
      expect(values("X-Content-Type-Options")).toEqual(["nosniff"]);
      expect(values("X-Frame-Options")).toEqual(["DENY"]);
    },
  );
});
