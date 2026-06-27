"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { generateBirthdayReply, fallbackReply } from "@/lib/ai";
import { wishSchema } from "@/lib/validation";
import type { Wish, WishStatus } from "@/types";

export interface SubmitWishResult {
  ok: boolean;
  wish?: Pick<Wish, "visitor_name" | "wish" | "ai_reply">;
  error?: string;
}

/**
 * PUBLIC action. Validates a wish, stores it as `pending`, generates exactly
 * one AI reply, persists it, and returns the wish + reply for instant display.
 * Uses the admin client (server-only) because RLS forbids guests from setting
 * ai_reply — but we never expose privileged data back to the visitor.
 */
export async function submitWish(input: {
  visitor_name: string;
  wish: string;
}): Promise<SubmitWishResult> {
  const parsed = wishSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid submission.",
    };
  }

  const { visitor_name, wish } = parsed.data;
  const supabase = createAdminClient();

  // Generate the single AI reply (fall back gracefully on failure).
  let aiReply: string;
  try {
    const settings = await getSettings();
    aiReply = await generateBirthdayReply(visitor_name, wish, settings);
  } catch (err) {
    console.error("AI reply generation failed:", err);
    aiReply = fallbackReply(visitor_name);
  }

  const { error } = await supabase.from("wishes").insert({
    visitor_name,
    wish,
    ai_reply: aiReply,
    status: "pending" satisfies WishStatus,
  });

  if (error) {
    console.error("Wish insert failed:", error);
    return { ok: false, error: "Could not save your wish. Please try again." };
  }

  revalidatePath("/");
  revalidatePath("/admin");

  return {
    ok: true,
    wish: { visitor_name, wish, ai_reply: aiReply },
  };
}

/* ------------------------------------------------------------------ */
/* Admin moderation actions (all guarded by requireAdmin)             */
/* ------------------------------------------------------------------ */

async function setStatus(id: string, status: WishStatus) {
  await requireAdmin();
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("wishes")
    .update({
      status,
      approved_at: status === "approved" ? new Date().toISOString() : null,
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
  revalidatePath("/");
}

export async function approveWish(id: string) {
  await setStatus(id, "approved");
}

export async function rejectWish(id: string) {
  await setStatus(id, "rejected");
}

export async function deleteWish(id: string) {
  await requireAdmin();
  const supabase = createAdminClient();
  const { error } = await supabase.from("wishes").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
  revalidatePath("/");
}

export async function togglePin(id: string, isPinned: boolean) {
  await requireAdmin();
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("wishes")
    .update({ is_pinned: isPinned })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
  revalidatePath("/");
}

export async function toggleFeatured(id: string, isFeatured: boolean) {
  await requireAdmin();
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("wishes")
    .update({ is_featured: isFeatured })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
  revalidatePath("/");
}

export async function editWish(
  id: string,
  fields: { visitor_name?: string; wish?: string; ai_reply?: string },
) {
  await requireAdmin();
  const supabase = createAdminClient();
  const { error } = await supabase.from("wishes").update(fields).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
  revalidatePath("/");
}

/** Regenerate the AI reply for an existing wish. */
export async function regenerateReply(id: string) {
  await requireAdmin();
  const supabase = createAdminClient();
  const { data: wish, error: fetchErr } = await supabase
    .from("wishes")
    .select("visitor_name, wish")
    .eq("id", id)
    .single();
  if (fetchErr || !wish) throw new Error("Wish not found.");

  let aiReply: string;
  try {
    const settings = await getSettings();
    aiReply = await generateBirthdayReply(wish.visitor_name, wish.wish, settings);
  } catch {
    aiReply = fallbackReply(wish.visitor_name);
  }

  const { error } = await supabase
    .from("wishes")
    .update({ ai_reply: aiReply })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
  revalidatePath("/");
}

/** Bulk moderation — used by the dashboard's multi-select toolbar. */
export async function bulkAction(
  ids: string[],
  action: "approve" | "reject" | "delete",
) {
  await requireAdmin();
  if (ids.length === 0) return;
  const supabase = createAdminClient();

  if (action === "delete") {
    const { error } = await supabase.from("wishes").delete().in("id", ids);
    if (error) throw new Error(error.message);
  } else {
    const status: WishStatus = action === "approve" ? "approved" : "rejected";
    const { error } = await supabase
      .from("wishes")
      .update({
        status,
        approved_at: status === "approved" ? new Date().toISOString() : null,
      })
      .in("id", ids);
    if (error) throw new Error(error.message);
  }
  revalidatePath("/admin");
  revalidatePath("/");
}
