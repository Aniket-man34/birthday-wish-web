"use client";

import { useMemo, useState, useTransition } from "react";
import Image from "next/image";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Star,
  Eye,
  EyeOff,
  Trash2,
  Pencil,
  GripVertical,
  CheckCircle2,
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { ImageEditModal } from "@/components/admin/ImageEditModal";
import { useToast } from "@/hooks/useToast";
import {
  reorderImages,
  deleteImage,
  toggleImageVisibility,
  setActiveHero,
} from "@/actions/images";
import { useRouter } from "next/navigation";
import type { ImageCategory, SiteImage } from "@/types";

const TABS: { value: ImageCategory; label: string }[] = [
  { value: "hero", label: "Hero" },
  { value: "journey", label: "My Journey" },
  { value: "gallery", label: "Gallery" },
  { value: "featured", label: "Featured" },
  { value: "background", label: "Background" },
];

function SortableCard({
  image,
  onEdit,
  onDelete,
  onToggleVisible,
  onSetHero,
}: {
  image: SiteImage;
  onEdit: () => void;
  onDelete: () => void;
  onToggleVisible: () => void;
  onSetHero: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: image.id });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 50 : undefined,
        opacity: isDragging ? 0.7 : 1,
      }}
      className="group relative overflow-hidden rounded-2xl border border-white/10 bg-charcoal"
    >
      <div className="relative aspect-square">
        <Image
          src={image.image_url}
          alt={image.title || "Image"}
          fill
          sizes="200px"
          className="object-cover"
        />
        {!image.is_visible && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60 text-xs text-white/70">
            Hidden
          </div>
        )}
        {image.category === "hero" && image.is_active && (
          <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-emerald-500/90 px-2 py-0.5 text-[10px] font-medium text-white">
            <CheckCircle2 className="h-3 w-3" /> Active
          </span>
        )}
        {/* Drag handle */}
        <button
          {...attributes}
          {...listeners}
          className="absolute right-2 top-2 cursor-grab rounded-lg bg-black/50 p-1 text-white/70 opacity-0 transition-opacity group-hover:opacity-100 active:cursor-grabbing"
          aria-label="Drag to reorder"
        >
          <GripVertical className="h-4 w-4" />
        </button>
      </div>

      <div className="space-y-1 p-2">
        <p className="truncate text-xs text-white/70">{image.title || "Untitled"}</p>
        <div className="flex items-center gap-1">
          <button onClick={onEdit} className="rounded-md p-1.5 text-white/50 hover:bg-white/10 hover:text-white" aria-label="Edit">
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button onClick={onToggleVisible} className="rounded-md p-1.5 text-white/50 hover:bg-white/10 hover:text-white" aria-label="Toggle visibility">
            {image.is_visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          </button>
          {image.category === "hero" && (
            <button onClick={onSetHero} className="rounded-md p-1.5 text-white/50 hover:bg-white/10 hover:text-amber-400" aria-label="Set as active hero">
              <Star className="h-3.5 w-3.5" />
            </button>
          )}
          <button onClick={onDelete} className="ml-auto rounded-md p-1.5 text-white/50 hover:bg-red-500/10 hover:text-red-400" aria-label="Delete">
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function ImageManager({ initialImages }: { initialImages: SiteImage[] }) {
  const { toast } = useToast();
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [images, setImages] = useState(initialImages);
  const [tab, setTab] = useState<ImageCategory>("hero");
  const [editing, setEditing] = useState<SiteImage | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  const visible = useMemo(
    () => images.filter((i) => i.category === tab).sort((a, b) => a.display_order - b.display_order),
    [images, tab],
  );

  function refresh() {
    startTransition(() => router.refresh());
  }

  function handleDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const ids = visible.map((i) => i.id);
    const oldIndex = ids.indexOf(active.id as string);
    const newIndex = ids.indexOf(over.id as string);
    const reordered = arrayMove(visible, oldIndex, newIndex);

    // Optimistic local update.
    setImages((prev) => {
      const others = prev.filter((i) => i.category !== tab);
      return [...others, ...reordered.map((img, idx) => ({ ...img, display_order: idx }))];
    });
    reorderImages(reordered.map((i) => i.id))
      .then(() => toast("Order saved.", "success"))
      .catch(() => toast("Could not save order.", "error"));
  }

  return (
    <div className="space-y-8">
      <ImageUploader
        onUploaded={() => {
          refresh();
          toast("Refreshed library.", "info");
        }}
      />

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto border-b border-white/10 pb-px">
        {TABS.map((t) => {
          const count = images.filter((i) => i.category === t.value).length;
          return (
            <button
              key={t.value}
              onClick={() => setTab(t.value)}
              className={`whitespace-nowrap border-b-2 px-4 py-2 text-sm transition-colors ${
                tab === t.value
                  ? "border-accent-purple text-white"
                  : "border-transparent text-white/50 hover:text-white"
              }`}
            >
              {t.label} <span className="text-white/30">({count})</span>
            </button>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <GlassCard className="p-12 text-center text-sm text-white/40">
          No images in this category yet. Upload some above.
        </GlassCard>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={visible.map((i) => i.id)} strategy={rectSortingStrategy}>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {visible.map((img) => (
                <SortableCard
                  key={img.id}
                  image={img}
                  onEdit={() => setEditing(img)}
                  onDelete={() => setConfirmDelete(img.id)}
                  onToggleVisible={() =>
                    toggleImageVisibility(img.id, !img.is_visible)
                      .then(() => {
                        setImages((prev) =>
                          prev.map((i) => (i.id === img.id ? { ...i, is_visible: !i.is_visible } : i)),
                        );
                      })
                      .catch(() => toast("Failed.", "error"))
                  }
                  onSetHero={() =>
                    setActiveHero(img.id)
                      .then(() => {
                        setImages((prev) =>
                          prev.map((i) =>
                            i.category === "hero"
                              ? { ...i, is_active: i.id === img.id }
                              : i,
                          ),
                        );
                        toast("Active hero updated.", "success");
                      })
                      .catch(() => toast("Failed.", "error"))
                  }
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      <ImageEditModal image={editing} onClose={() => setEditing(null)} onSaved={refresh} />

      <ConfirmDialog
        open={!!confirmDelete}
        title="Delete this image?"
        message="The image will be removed from storage and the website. This cannot be undone."
        confirmLabel="Delete"
        onConfirm={() => {
          if (!confirmDelete) return;
          const id = confirmDelete;
          setConfirmDelete(null);
          deleteImage(id)
            .then(() => {
              setImages((prev) => prev.filter((i) => i.id !== id));
              toast("Image deleted.", "success");
            })
            .catch(() => toast("Delete failed.", "error"));
        }}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}
