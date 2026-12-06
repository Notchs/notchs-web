/**
 * Single access point for environment variables.
 * Read `process.env` here only, so defaults and naming stay in one place.
 */
export const env = {
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? "https://www.notchs.com",
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000",
  /** Bot number in international format, digits only (used in wa.me links). */
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",
  /** Cloudflare Turnstile site key; pairs with the secret key on the backend. */
  turnstileSiteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "",
  /** False under `next dev`; local dev also counts as "public" below. */
  isProductionBuild: process.env.NODE_ENV === "production",
  /**
   * "public" on the live site. Anything else, including a missing value, means
   * a team build: every page asks for the team login. Set by next.config.ts.
   */
  siteAccess:
    process.env.SITE_ACCESS === "public"
      ? ("public" as const)
      : ("team" as const),
  /** Where this build runs: "cloudflare", "netlify" or "local". Set by next.config.ts. */
  hosting:
    process.env.HOSTING === "cloudflare" || process.env.HOSTING === "netlify"
      ? process.env.HOSTING
      : ("local" as const),
} as const;
