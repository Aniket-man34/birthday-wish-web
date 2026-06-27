import { createClient } from "@supabase/supabase-js";

/**
 * Privileged Supabase client using the service-role key. This BYPASSES Row
 * Level Security and must ONLY be imported in server-only code (Server
 * Actions / Route Handlers). Never import this into a Client Component.
 *
 * Used for: inserting wishes with the AI reply, image upload to Storage,
 * moderation writes, and settings updates after the admin session is verified.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error(
      "Missing Supabase admin credentials. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.",
    );
  }

  return createClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
