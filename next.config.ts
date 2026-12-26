import type { NextConfig } from "next";

import { API_PROXY_PREFIX } from "./src/config/api";
import { env } from "./src/config/env";

/** Icons and images change rarely, so browsers may keep them for a week. */
const WEEK_CACHE = [{ key: "Cache-Control", value: "public, max-age=604800" }];

/** The branch whose Cloudflare build is the live site. */
const CLOUDFLARE_PRODUCTION_BRANCH = "main";

/**
 * Where this build will run. Netlify sets NETLIFY during its builds;
 * Cloudflare Workers Builds sets WORKERS_CI and WORKERS_CI_BRANCH.
 */
function hosting() {
  if (process.env.WORKERS_CI === "1") return "cloudflare";
  if (process.env.NETLIFY === "true") return "netlify";
  return "local";
}

const HOSTING = hosting();

/**
 * Who may open this build: "public" on the live site, "team" on every test
 * link, which then asks for the team login (see src/proxy.ts).
 * - Netlify: public only for the production deploy (CONTEXT).
 * - Cloudflare: public only when built from `main`; every other branch, or a
 *   build that doesn't say its branch, is a team build.
 * - Your own machine: public, so `npm run dev` just works.
 * Set SITE_ACCESS to override, e.g. SITE_ACCESS=team to try the login locally.
 */
function siteAccess() {
  if (process.env.SITE_ACCESS) return process.env.SITE_ACCESS;
  if (HOSTING === "netlify") {
    return process.env.CONTEXT === "production" ? "public" : "team";
  }
  if (HOSTING === "cloudflare") {
    return process.env.WORKERS_CI_BRANCH === CLOUDFLARE_PRODUCTION_BRANCH
      ? "public"
      : "team";
  }
  return "public";
}

const SITE_ACCESS = siteAccess();

/**
 * On every page. Browsers use only https for a year (this address only, not
 * its subdomains), and never guess a file's type. No other site may show Notchs
 * inside a frame (stops click-tricking on login and admin pages), other sites
 * never get a full Notchs address (login links carry a token), and the only
 * device feature the site may ask for is location ("Use my location" on the
 * city map). Netlify adds the first two by itself; Cloudflare doesn't.
 */
const SECURITY = [
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(self), payment=()",
  },
];

/** Team builds tell search engines to skip every response, files included. */
const NO_INDEX = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Fixed at build time, so the live site can never switch to "team" at runtime.
  env: { SITE_ACCESS, HOSTING },
  images: {
    // AVIF where the browser supports it (smallest), WebP otherwise.
    formats: ["image/avif", "image/webp"],
    qualities: [75],
    // Landing photos rarely change, so keep resized copies for 31 days.
    minimumCacheTTL: 2678400,
  },
  async headers() {
    return [
      { source: "/:path*", headers: SECURITY },
      { source: "/favicon.ico", headers: WEEK_CACHE },
      { source: "/:path(.*\\.png)", headers: WEEK_CACHE },
      ...(SITE_ACCESS === "public"
        ? []
        : [{ source: "/:path*", headers: NO_INDEX }]),
    ];
  },
  /**
   * Proxies API calls through this origin, so the backend's HttpOnly login
   * cookies are first-party and the browser doesn't block them.
   */
  async rewrites() {
    return [
      {
        source: `${API_PROXY_PREFIX}/:path*`,
        destination: `${env.apiUrl}/api/:path*`,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
