import "server-only";
import { createClient } from "@/lib/supabase/server";
import { DEFAULT_SETTINGS } from "@/lib/constants";
import type { SiteImage, SiteSettings, Wish } from "@/types";

/**
 * Public data-access layer. These run on the server and rely on RLS, which
 * exposes only: approved wishes, visible images, and the settings row.
 */

export async function getSettings(): Promise<SiteSettings> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("settings")
    .select("*")
    .limit(1)
    .maybeSingle();

  if (!data) return DEFAULT_SETTINGS;
  // Merge over defaults so a partially-populated row never breaks the UI.
  return { ...DEFAULT_SETTINGS, ...data } as SiteSettings;
}

/** The currently active hero image (admin selects one). */
export async function getHeroImage(): Promise<SiteImage | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("images")
    .select("*")
    .eq("category", "hero")
    .eq("is_visible", true)
    .eq("is_active", true)
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return (data as SiteImage) ?? null;
}

/** Ordered, visible "My Journey" images. */
export async function getJourneyImages(): Promise<SiteImage[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("images")
    .select("*")
    .eq("category", "journey")
    .eq("is_visible", true)
    .order("display_order", { ascending: true });
  return (data as SiteImage[]) ?? [];
}

/** Ordered, visible gallery images. */
export async function getGalleryImages(): Promise<SiteImage[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("images")
    .select("*")
    .eq("category", "gallery")
    .eq("is_visible", true)
    .order("display_order", { ascending: true });
  return (data as SiteImage[]) ?? [];
}

/** Approved wishes for the public Wish Wall. Pinned first, then newest. */
export async function getApprovedWishes(limit = 60): Promise<Wish[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("wishes")
    .select("*")
    .eq("status", "approved")
    .order("is_pinned", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data as Wish[]) ?? [];
}
