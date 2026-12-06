import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";
import doQueue from "@opennextjs/cloudflare/overrides/queue/do-queue";

/**
 * How the site runs on Cloudflare Workers (wrangler.jsonc has the bindings).
 *
 * - Incremental cache in R2: keeps "use cache" results and prerendered pages,
 *   e.g. the homepage map's places (5-minute cacheLife).
 * - Durable Object queue: refreshes those in the background when they go
 *   stale (time-based revalidation needs it).
 * - No tag cache: nothing calls revalidateTag/revalidatePath yet. Add one
 *   (D1 or sharded Durable Objects) before anything does.
 * - Cache interception stays off: it doesn't work with Partial Prerendering,
 *   which Cache Components turns on.
 */
export default defineCloudflareConfig({
  incrementalCache: r2IncrementalCache,
  queue: doQueue,
  enableCacheInterception: false,
});
