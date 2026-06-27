"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/auth";
import { imageMetaSchema } from "@/lib/validation";
import {
  STORAGE_BUCKET,
  ACCEPTED_IMAGE_TYPES,
  MAX_IMAGE_BYTES,
} from "@/lib/constants";
import type { ImageCategory, SiteImage } from "@/types";

export interface UploadResult {
  ok: boolean;
  image?: SiteImage;
  error?: string;
}

/** Slugify a filename for safe storage paths. */
function safeName(name: string): string {
  const dot = name.lastIndexOf(".");
  const base = (dot === -1 ? name : name.slice(0, dot))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  const ext = dot === -1 ? "" : name.slice(dot).toLowerCase();
  return `${base || "image"}${ext}`;
}

/**
 * Upload an image (FormData) to Supabase Storage and create its DB row.
 * Admin-only. The file never touches the client beyond the browser->server
 * action boundary; the service-role key stays on the server.
 */
export async function uploadImage(formData: FormData): Promise<UploadResult> {
  await requireAdmin();

  const file = formData.get("file") as File | null;
  const category = (formData.get("category") as ImageCategory) || "gallery";

  if (!file) return { ok: false, error: "No file provided." };
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    return { ok: false, error: "Unsupported format. Use JPG, PNG, WEBP or AVIF." };
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return { ok: false, error: "File too large. Maximum size is 20 MB." };
  }

  const supabase = createAdminClient();
  const path = `${category}/${Date.now()}-${safeName(file.name)}`;

  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(path, file, { contentType: file.type, upsert: false });

  if (uploadError) {
    console.error("Storage upload failed:", uploadError);
    return { ok: false, error: "Upload failed. Please try again." };
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);

  // Append to the end of the category's order.
  const { data: maxRow } = await supabase
    .from("images")
    .select("display_order")
    .eq("category", category)
    .order("display_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  const nextOrder = (maxRow?.display_order ?? -1) + 1;

  const { data, error: insertError } = await supabase
    .from("images")
    .insert({
      image_url: publicUrl,
      storage_path: path,
      category,
      display_order: nextOrder,
      is_active: category === "hero" ? false : true,
    })
    .select("*")
    .single();

  if (insertError) {
    // Roll back the orphaned storage object.
    await supabase.storage.from(STORAGE_BUCKET).remove([path]);
    console.error("Image row insert failed:", insertError);
    return { ok: false, error: "Could not save image metadata." };
  }

  revalidatePath("/admin/images");
  revalidatePath("/");
  return { ok: true, image: data as SiteImage };
}

/** Update editable metadata + animation settings for an image. */
export async function updateImage(input: unknown): Promise<{ ok: boolean; error?: string }> {
  await requireAdmin();
  const parsed = imageMetaSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message };
  }
  const { id, ...fields } = parsed.data;
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("images")
    .update({ ...fields, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/images");
  revalidatePath("/");
  return { ok: true };
}

/** Toggle image visibility on the public site. */
export async function toggleImageVisibility(id: string, visible: boolean) {
  await requireAdmin();
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("images")
    .update({ is_visible: visible, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/images");
  revalidatePath("/");
}

/** Select a hero image as the single active one (deactivates the rest). */
export async function setActiveHero(id: string) {
  await requireAdmin();
  const supabase = createAdminClient();
  await supabase.from("images").update({ is_active: false }).eq("category", "hero");
  const { error } = await supabase
    .from("images")
    .update({ is_active: true, is_visible: true, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/images");
  revalidatePath("/");
}

/** Persist a new drag-and-drop ordering for a category. */
export async function reorderImages(orderedIds: string[]) {
  await requireAdmin();
  const supabase = createAdminClient();
  await Promise.all(
    orderedIds.map((id, index) =>
      supabase
        .from("images")
        .update({ display_order: index, updated_at: new Date().toISOString() })
        .eq("id", id),
    ),
  );
  revalidatePath("/admin/images");
  revalidatePath("/");
}

/** Delete an image: remove the storage object and its row. */
export async function deleteImage(id: string) {
  await requireAdmin();
  const supabase = createAdminClient();
  const { data: img } = await supabase
    .from("images")
    .select("storage_path")
    .eq("id", id)
    .single();
  if (img?.storage_path) {
    await supabase.storage.from(STORAGE_BUCKET).remove([img.storage_path]);
  }
  const { error } = await supabase.from("images").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/images");
  revalidatePath("/");
}

/** List all images for the admin manager (bypasses visibility filters). */
export async function listAllImages(): Promise<SiteImage[]> {
  await requireAdmin();
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("images")
    .select("*")
    .order("category", { ascending: true })
    .order("display_order", { ascending: true });
  return (data as SiteImage[]) ?? [];
}
