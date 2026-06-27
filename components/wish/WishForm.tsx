"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Heart, Smile } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { useToast } from "@/hooks/useToast";
import { submitWish } from "@/actions/wishes";
import { fireConfetti } from "@/components/effects/Confetti";
import { WISH_NAME_MAX, WISH_TEXT_MAX } from "@/lib/constants";
import type { SiteSettings } from "@/types";

const EMOJIS = ["❤️", "🎉", "🥳", "🎂", "✨", "🙌", "🔥", "🌟", "🎁", "😊"];

interface WishFormProps {
  settings: SiteSettings;
}

/**
 * Premium wish submission card. On success it shows the visitor's wish and the
 * single AI reply inline — no chat, no follow-up (spec Part 3).
 */
export function WishForm({ settings }: WishFormProps) {
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [wish, setWish] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ wish: string; reply: string } | null>(
    null,
  );

  const remaining = WISH_TEXT_MAX - wish.length;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !wish.trim()) {
      toast("Please add your name and a wish.", "error");
      return;
    }
    setLoading(true);
    try {
      const res = await submitWish({ visitor_name: name, wish });
      if (!res.ok || !res.wish) {
        toast(res.error ?? "Something went wrong.", "error");
        return;
      }
      setResult({ wish: res.wish.wish, reply: res.wish.ai_reply ?? "" });
      if (settings.enable_confetti) fireConfetti();
      toast("Your wish was sent! 🎉", "success");
    } catch {
      toast("Network error. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setResult(null);
    setName("");
    setWish("");
  }

  return (
    <div className="mx-auto w-full max-w-xl">
      <AnimatePresence mode="wait">
        {result ? (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
          >
            <GlassCard className="p-8 text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 18 }}
                className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-accent-purple to-accent-blue shadow-glow"
              >
                <Heart className="h-7 w-7 text-white" fill="white" />
              </motion.div>
              <h3 className="text-xl font-semibold">Thank you! 🎉</h3>
              <p className="mt-2 text-sm text-white/55">
                Here&apos;s a note back from Aniket:
              </p>
              <blockquote className="mt-5 rounded-2xl bg-white/[0.04] p-5 text-left text-white/85">
                {result.reply}
              </blockquote>
              <p className="mt-5 text-xs text-white/40">
                Your wish will appear on the wall once approved.
              </p>
              <Button variant="secondary" className="mt-6" onClick={reset}>
                Send another wish
              </Button>
            </GlassCard>
          </motion.div>
        ) : (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <GlassCard className="p-6 sm:p-8">
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label htmlFor="name" className="mb-2 block text-sm text-white/70">
                    Your name
                  </label>
                  <input
                    id="name"
                    type="text"
                    value={name}
                    maxLength={WISH_NAME_MAX}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Jordan"
                    required
                    className="w-full rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-white outline-none transition-all duration-300 placeholder:text-white/30 focus:border-accent-purple/50 focus:bg-white/[0.05] focus:ring-2 focus:ring-accent-purple/20"
                  />
                </div>

                <div>
                  <label htmlFor="wish" className="mb-2 block text-sm text-white/70">
                    Your birthday wish
                  </label>
                  <textarea
                    id="wish"
                    value={wish}
                    maxLength={WISH_TEXT_MAX}
                    onChange={(e) => setWish(e.target.value)}
                    placeholder={settings.wish_placeholder}
                    required
                    rows={4}
                    className="w-full resize-none rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-white outline-none transition-all duration-300 placeholder:text-white/30 focus:border-accent-purple/50 focus:bg-white/[0.05] focus:ring-2 focus:ring-accent-purple/20"
                  />
                  <div className="mt-2 flex items-center justify-between">
                    <div className="flex items-center gap-1 text-white/40">
                      <Smile className="h-4 w-4" />
                      <div className="flex gap-1">
                        {EMOJIS.map((em) => (
                          <button
                            key={em}
                            type="button"
                            onClick={() =>
                              setWish((w) =>
                                (w + em).slice(0, WISH_TEXT_MAX),
                              )
                            }
                            className="text-base transition-transform hover:scale-125"
                            aria-label={`Add ${em}`}
                          >
                            {em}
                          </button>
                        ))}
                      </div>
                    </div>
                    <span
                      className={`text-xs ${
                        remaining < 30 ? "text-red-400" : "text-white/40"
                      }`}
                    >
                      {remaining}
                    </span>
                  </div>
                </div>

                <Button
                  type="submit"
                  size="lg"
                  loading={loading}
                  className="w-full"
                >
                  {!loading && <Send className="h-4 w-4" />}
                  {loading ? "Sending…" : settings.wish_button_text}
                </Button>
              </form>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
