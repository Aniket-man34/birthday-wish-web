"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/hooks/useToast";
import { updateImage } from "@/actions/images";
import { ANIMATION_OPTIONS } from "@/lib/constants";
import type { ImageCategory, SiteImage, AnimationTrigger } from "@/types";

const CATEGORIES: ImageCategory[] = ["hero", "journey", "gallery", "featured", "background"];
const TRIGGERS: AnimationTrigger[] = ["load", "scroll", "hover"];

/** Modal editor for an image's metadata + full animation configuration. */
export function ImageEditModal({
  image,
  onClose,
  onSaved,
}: {
  image: SiteImage | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<SiteImage | null>(image);

  // Keep local form in sync when a new image is opened.
  if (image && form?.id !== image.id) setForm(image);
  if (!image || !form) return null;

  function set<K extends keyof SiteImage>(key: K, value: SiteImage[K]) {
    setForm((f) => (f ? { ...f, [key]: value } : f));
  }

  async function save() {
    if (!form) return;
    setSaving(true);
    const res = await updateImage({
      id: form.id,
      title: form.title,
      description: form.description,
      quote: form.quote,
      category: form.category,
      animation_type: form.animation_type,
      animation_duration: form.animation_duration,
      animation_delay: form.animation_delay,
      animation_trigger: form.animation_trigger,
      parallax_speed: form.parallax_speed,
      hover_scale: form.hover_scale,
      display_order: form.display_order,
      is_featured: form.is_featured,
      is_visible: form.is_visible,
    });
    setSaving(false);
    if (res.ok) {
      toast("Image updated.", "success");
      onSaved();
      onClose();
    } else {
      toast(res.error ?? "Update failed.", "error");
    }
  }

  const field =
    "w-full rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-sm outline-none focus:border-accent-purple/40";

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[120] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 16 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="glass-strong max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-3xl p-6"
        >
          <div className="mb-5 flex items-center justify-between">
            <h3 className="text-lg font-semibold">Edit Image</h3>
            <button onClick={onClose} className="text-white/50 hover:text-white" aria-label="Close">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs text-white/50">Title</label>
                <input
                  className={field}
                  value={form.title ?? ""}
                  onChange={(e) => set("title", e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-white/50">Category</label>
                <select
                  className={field}
                  value={form.category}
                  onChange={(e) => set("category", e.target.value as ImageCategory)}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs text-white/50">Description</label>
              <textarea
                className={field}
                rows={2}
                value={form.description ?? ""}
                onChange={(e) => set("description", e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-white/50">Quote</label>
              <input
                className={field}
                value={form.quote ?? ""}
                onChange={(e) => set("quote", e.target.value)}
              />
            </div>

            <div className="border-t border-white/10 pt-4">
              <p className="mb-3 text-xs font-medium uppercase tracking-wide text-white/40">
                Animation
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-white/50">Type</label>
                  <select
                    className={field}
                    value={form.animation_type}
                    onChange={(e) => set("animation_type", e.target.value as SiteImage["animation_type"])}
                  >
                    {ANIMATION_OPTIONS.map((a) => (
                      <option key={a.value} value={a.value}>
                        {a.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-white/50">Trigger</label>
                  <select
                    className={field}
                    value={form.animation_trigger}
                    onChange={(e) => set("animation_trigger", e.target.value as AnimationTrigger)}
                  >
                    {TRIGGERS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-white/50">
                    Duration ({form.animation_duration}s)
                  </label>
                  <input
                    type="range"
                    min={0.1}
                    max={3}
                    step={0.1}
                    value={form.animation_duration}
                    onChange={(e) => set("animation_duration", parseFloat(e.target.value))}
                    className="w-full accent-accent-purple"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-white/50">
                    Delay ({form.animation_delay}s)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={2}
                    step={0.1}
                    value={form.animation_delay}
                    onChange={(e) => set("animation_delay", parseFloat(e.target.value))}
                    className="w-full accent-accent-purple"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-white/50">
                    Parallax speed ({form.parallax_speed})
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={2}
                    step={0.1}
                    value={form.parallax_speed}
                    onChange={(e) => set("parallax_speed", parseFloat(e.target.value))}
                    className="w-full accent-accent-purple"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-white/50">
                    Hover scale ({form.hover_scale})
                  </label>
                  <input
                    type="range"
                    min={1}
                    max={1.5}
                    step={0.05}
                    value={form.hover_scale}
                    onChange={(e) => set("hover_scale", parseFloat(e.target.value))}
                    className="w-full accent-accent-purple"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-4 border-t border-white/10 pt-4">
              <label className="flex items-center gap-2 text-sm text-white/70">
                <input
                  type="checkbox"
                  checked={form.is_visible}
                  onChange={(e) => set("is_visible", e.target.checked)}
                  className="h-4 w-4 accent-accent-purple"
                />
                Visible
              </label>
              <label className="flex items-center gap-2 text-sm text-white/70">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={(e) => set("is_featured", e.target.checked)}
                  className="h-4 w-4 accent-accent-purple"
                />
                Featured
              </label>
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <Button variant="ghost" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button size="sm" loading={saving} onClick={save}>
              Save changes
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
