"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { UploadCloud, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/useToast";
import { uploadImage } from "@/actions/images";
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_IMAGE_BYTES,
} from "@/lib/constants";
import type { ImageCategory } from "@/types";

const CATEGORIES: { value: ImageCategory; label: string }[] = [
  { value: "hero", label: "Hero" },
  { value: "journey", label: "My Journey" },
  { value: "gallery", label: "Gallery" },
  { value: "featured", label: "Featured" },
  { value: "background", label: "Background" },
];

/** Drag-and-drop / picker uploader with progress + category selection. */
export function ImageUploader({ onUploaded }: { onUploaded: () => void }) {
  const { toast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [category, setCategory] = useState<ImageCategory>("gallery");
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [queue, setQueue] = useState<{ name: string; status: "uploading" | "done" | "error" }[]>([]);

  async function handleFiles(files: FileList | File[]) {
    const list = Array.from(files);
    if (list.length === 0) return;
    setUploading(true);

    for (const file of list) {
      if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
        toast(`${file.name}: unsupported format.`, "error");
        continue;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        toast(`${file.name}: exceeds 20 MB.`, "error");
        continue;
      }
      setQueue((q) => [...q, { name: file.name, status: "uploading" }]);
      const fd = new FormData();
      fd.append("file", file);
      fd.append("category", category);
      const res = await uploadImage(fd);
      setQueue((q) =>
        q.map((item) =>
          item.name === file.name
            ? { ...item, status: res.ok ? "done" : "error" }
            : item,
        ),
      );
      if (!res.ok) toast(res.error ?? "Upload failed.", "error");
    }

    setUploading(false);
    toast("Upload complete.", "success");
    onUploaded();
    setTimeout(() => setQueue([]), 2500);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <label className="text-sm text-white/60">Upload to:</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as ImageCategory)}
          className="rounded-xl border border-white/10 bg-charcoal py-2 px-3 text-sm outline-none focus:border-accent-purple/40"
        >
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      <motion.div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed p-10 text-center transition-colors ${
          dragging
            ? "border-accent-purple/60 bg-accent-purple/5"
            : "border-white/15 hover:border-white/30"
        }`}
      >
        {uploading ? (
          <Loader2 className="h-8 w-8 animate-spin text-accent-violet" />
        ) : (
          <UploadCloud className="h-8 w-8 text-white/40" />
        )}
        <p className="mt-3 text-sm text-white/70">
          Drag &amp; drop images here, or click to browse
        </p>
        <p className="mt-1 text-xs text-white/35">
          JPG, PNG, WEBP, AVIF · up to 20 MB each
        </p>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_IMAGE_TYPES.join(",")}
          multiple
          className="hidden"
          onChange={(e) => e.target.files && handleFiles(e.target.files)}
        />
      </motion.div>

      {queue.length > 0 && (
        <div className="space-y-1">
          {queue.map((item, i) => (
            <div
              key={`${item.name}-${i}`}
              className="flex items-center justify-between rounded-lg bg-white/[0.03] px-3 py-2 text-xs"
            >
              <span className="truncate text-white/60">{item.name}</span>
              <span
                className={
                  item.status === "done"
                    ? "text-emerald-400"
                    : item.status === "error"
                      ? "text-red-400"
                      : "text-white/40"
                }
              >
                {item.status === "uploading" ? "Uploading…" : item.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
