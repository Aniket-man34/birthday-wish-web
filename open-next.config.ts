import { defineCloudflareConfig } from "@opennextjs/cloudflare";

/**
 * OpenNext adapter config that lets this Next.js app run on Cloudflare Workers.
 * Defaults are sufficient for this site (no incremental-cache/queue bindings
 * configured yet). See https://opennext.js.org/cloudflare for cache options.
 */
export default defineCloudflareConfig();
