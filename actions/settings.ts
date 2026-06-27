"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/auth";
import type { SiteSettings } from "@/types";

/**
 * Update site-wide settings (CMS text, toggles, AI config, social links).
 * Admin-only. There is exactly one settings row (singleton).
 */
export async function updateSettings(
  patch: Partial<Omit<SiteSettings, "id" | "updated_at">>,
): Promise<{ ok: boolean; error?: string }> {
  await requireAdmin();
  const supabase = createAdminClient();

  // Find the singleton row (or create it).
  const { data: existing } = await supabase
    .from("settings")
    .select("id")
    .limit(1)
    .maybeSingle();

  const payload = { ...patch, updated_at: new Date().toISOString() };

  if (existing?.id) {
    const { error } = await supabase
      .from("settings")
      .update(payload)
      .eq("id", existing.id);
    if (error) return { ok: false, error: error.message };
  } else {
    const { error } = await supabase.from("settings").insert(payload);
    if (error) return { ok: false, error: error.message };
  }

  revalidatePath("/", "layout");
  revalidatePath("/admin/settings");
  return { ok: true };
}
