"use client";

import { useMemo, useState, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check,
  X,
  Trash2,
  RefreshCw,
  Pin,
  Sparkles,
  Search,
  Pencil,
  Save,
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/hooks/useToast";
import { formatDateTime, initials } from "@/lib/utils";
import {
  approveWish,
  rejectWish,
  deleteWish,
  regenerateReply,
  togglePin,
  toggleFeatured,
  editWish,
  bulkAction,
} from "@/actions/wishes";
import type { Wish } from "@/types";

type Sort = "newest" | "oldest" | "alpha";

interface Props {
  wishes: Wish[];
  variant: "pending" | "approved";
}

/** Full moderation surface: search, sort, bulk + per-card actions, inline edit. */
export function WishModeration({ wishes, variant }: Props) {
  const { toast } = useToast();
  const [pending, startTransition] = useTransition();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("newest");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [confirm, setConfirm] = useState<null | { fn: () => void; title: string; message: string }>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<{ wish: string; ai_reply: string }>({ wish: "", ai_reply: "" });

  const filtered = useMemo(() => {
    let list = wishes.filter(
      (w) =>
        w.visitor_name.toLowerCase().includes(query.toLowerCase()) ||
        w.wish.toLowerCase().includes(query.toLowerCase()),
    );
    list = [...list].sort((a, b) => {
      if (sort === "alpha") return a.visitor_name.localeCompare(b.visitor_name);
      const da = new Date(a.created_at).getTime();
      const db = new Date(b.created_at).getTime();
      return sort === "newest" ? db - da : da - db;
    });
    return list;
  }, [wishes, query, sort]);

  function run(action: () => Promise<void>, successMsg: string) {
    startTransition(async () => {
      try {
        await action();
        toast(successMsg, "success");
      } catch (e) {
        toast(e instanceof Error ? e.message : "Action failed.", "error");
      }
    });
  }

  function toggleSelect(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function runBulk(action: "approve" | "reject" | "delete") {
    const ids = Array.from(selected);
    if (ids.length === 0) return;
    const exec = () =>
      run(async () => {
        await bulkAction(ids, action);
        setSelected(new Set());
      }, `${ids.length} wish(es) ${action}d.`);
    if (action === "delete") {
      setConfirm({
        title: "Delete selected wishes?",
        message: `This permanently removes ${ids.length} wish(es). This cannot be undone.`,
        fn: () => {
          exec();
          setConfirm(null);
        },
      });
    } else {
      exec();
    }
  }

  function startEdit(w: Wish) {
    setEditing(w.id);
    setDraft({ wish: w.wish, ai_reply: w.ai_reply ?? "" });
  }

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name or wish…"
            className="w-full rounded-xl border border-white/10 bg-white/[0.03] py-2 pl-9 pr-3 text-sm outline-none focus:border-accent-purple/40"
          />
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as Sort)}
          className="rounded-xl border border-white/10 bg-charcoal py-2 px-3 text-sm outline-none focus:border-accent-purple/40"
        >
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="alpha">Alphabetical</option>
        </select>
      </div>

      {/* Bulk toolbar */}
      <AnimatePresence>
        {selected.size > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="glass flex items-center gap-3 rounded-2xl px-4 py-3"
          >
            <span className="text-sm text-white/70">{selected.size} selected</span>
            <div className="ml-auto flex gap-2">
              {variant === "pending" && (
                <Button size="sm" onClick={() => runBulk("approve")}>
                  <Check className="h-3.5 w-3.5" /> Approve
                </Button>
              )}
              <Button size="sm" variant="secondary" onClick={() => runBulk("reject")}>
                <X className="h-3.5 w-3.5" /> Reject
              </Button>
              <Button size="sm" variant="danger" onClick={() => runBulk("delete")}>
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* List */}
      <div className="space-y-4">
        {filtered.map((w) => (
          <GlassCard key={w.id} className="p-5">
            <div className="flex items-start gap-4">
              <input
                type="checkbox"
                checked={selected.has(w.id)}
                onChange={() => toggleSelect(w.id)}
                className="mt-1 h-4 w-4 accent-accent-purple"
                aria-label={`Select wish from ${w.visitor_name}`}
              />
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent-purple to-accent-blue text-sm font-semibold">
                {initials(w.visitor_name)}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium">{w.visitor_name}</p>
                  {w.is_pinned && <Pin className="h-3.5 w-3.5 text-accent-violet" />}
                  {w.is_featured && <Sparkles className="h-3.5 w-3.5 text-accent-blue" />}
                  <span className="text-xs text-white/35">
                    {formatDateTime(w.created_at)}
                  </span>
                </div>

                {editing === w.id ? (
                  <div className="mt-3 space-y-2">
                    <textarea
                      value={draft.wish}
                      onChange={(e) => setDraft((d) => ({ ...d, wish: e.target.value }))}
                      rows={2}
                      className="w-full rounded-xl border border-white/10 bg-white/[0.03] p-3 text-sm outline-none focus:border-accent-purple/40"
                    />
                    <textarea
                      value={draft.ai_reply}
                      onChange={(e) => setDraft((d) => ({ ...d, ai_reply: e.target.value }))}
                      rows={2}
                      className="w-full rounded-xl border border-white/10 bg-white/[0.03] p-3 text-sm text-white/70 outline-none focus:border-accent-purple/40"
                    />
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() =>
                          run(async () => {
                            await editWish(w.id, draft);
                            setEditing(null);
                          }, "Wish updated.")
                        }
                      >
                        <Save className="h-3.5 w-3.5" /> Save
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="mt-2 text-sm text-white/85">{w.wish}</p>
                    {w.ai_reply && (
                      <div className="mt-3 rounded-xl border border-white/5 bg-white/[0.03] p-3">
                        <p className="mb-1 text-[11px] font-medium text-accent-violet">
                          AI Reply
                        </p>
                        <p className="text-sm text-white/60">{w.ai_reply}</p>
                      </div>
                    )}
                  </>
                )}

                {/* Per-card actions */}
                <div className="mt-4 flex flex-wrap gap-2">
                  {variant === "pending" && (
                    <Button size="sm" onClick={() => run(() => approveWish(w.id), "Approved.")}>
                      <Check className="h-3.5 w-3.5" /> Approve
                    </Button>
                  )}
                  {variant === "approved" ? (
                    <>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => run(() => togglePin(w.id, !w.is_pinned), w.is_pinned ? "Unpinned." : "Pinned.")}
                      >
                        <Pin className="h-3.5 w-3.5" /> {w.is_pinned ? "Unpin" : "Pin"}
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => run(() => toggleFeatured(w.id, !w.is_featured), "Updated.")}
                      >
                        <Sparkles className="h-3.5 w-3.5" /> {w.is_featured ? "Unfeature" : "Feature"}
                      </Button>
                    </>
                  ) : (
                    <Button size="sm" variant="secondary" onClick={() => run(() => rejectWish(w.id), "Rejected.")}>
                      <X className="h-3.5 w-3.5" /> Reject
                    </Button>
                  )}
                  <Button size="sm" variant="ghost" onClick={() => startEdit(w)}>
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => run(() => regenerateReply(w.id), "Reply regenerated.")}
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Regenerate
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-red-400 hover:bg-red-500/10"
                    onClick={() =>
                      setConfirm({
                        title: "Delete this wish?",
                        message: "This permanently removes the wish. This cannot be undone.",
                        fn: () => {
                          run(() => deleteWish(w.id), "Deleted.");
                          setConfirm(null);
                        },
                      })
                    }
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </Button>
                </div>
              </div>
            </div>
          </GlassCard>
        ))}

        {filtered.length === 0 && (
          <GlassCard className="p-12 text-center text-sm text-white/40">
            No {variant} wishes{query ? " match your search" : ""}.
          </GlassCard>
        )}
      </div>

      <ConfirmDialog
        open={!!confirm}
        title={confirm?.title ?? ""}
        message={confirm?.message ?? ""}
        confirmLabel="Delete"
        onConfirm={() => confirm?.fn()}
        onCancel={() => setConfirm(null)}
      />

      {pending && (
        <p className="text-center text-xs text-white/30">Saving…</p>
      )}
    </div>
  );
}
