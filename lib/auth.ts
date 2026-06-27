import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { User } from "@supabase/supabase-js";

/**
 * Returns the authenticated admin user, or null. Uses getUser() which
 * re-validates the session against Supabase Auth (not just the cookie).
 */
export async function getCurrentUser(): Promise<User | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

/**
 * Guard for Server Actions: throws if there is no authenticated session.
 * Public sign-up is disabled in Supabase, so any valid session is the admin.
 */
export async function requireAdmin(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Unauthorized. Admin session required.");
  }
  return user;
}
