import { createBrowserClient } from "@supabase/ssr";

/**
 * Browser Supabase client. Uses the public anon/publishable key, so all
 * access is constrained by Row Level Security. Safe to use in Client
 * Components. Never put the service-role key here.
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
