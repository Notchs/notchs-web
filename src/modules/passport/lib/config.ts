import { env } from "@/config/env";

export type PassportDataMode = "mock" | "api";

/**
 * Where the passport gets its data. "api" is the real backend and the only
 * value to commit. Set "mock" on your own machine to see every page with
 * example data and no login, for design work only.
 */
export const PASSPORT_DATA_MODE = "api" as PassportDataMode;

/** Mock data never reaches the live site, whatever the setting says. */
export const USES_MOCK =
  PASSPORT_DATA_MODE === "mock" &&
  (env.siteAccess === "team" || !env.isProductionBuild);

/**
 * The points, rewards and rank pages run on example data until the API serves
 * them. Team builds and local copies show it, labelled; the live site shows
 * "Opens soon" instead.
 */
export const SHOWS_EXAMPLE_DATA =
  env.siteAccess === "team" || !env.isProductionBuild;
