"use client";

import { motion } from "framer-motion";
import { Pin, Sparkles } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionHeading } from "@/components/landing/SectionHeading";
import { WishForm } from "@/components/wish/WishForm";
import { formatDate, initials } from "@/lib/utils";
import type { SiteSettings, Wish } from "@/types";

interface WishSectionProps {
  settings: SiteSettings;
  wishes: Wish[];
}

/** Combines the wish form and the public Wish Wall (approved wishes only). */
export function WishSection({ settings, wishes }: WishSectionProps) {
  return (
    <section id="wishes" className="relative px-5 py-28 sm:py-36">
      <div className="mx-auto max-w-6xl">
        <SectionHeading title={settings.wish_title} subtitle={settings.wish_subtitle} />

        <WishForm settings={settings} />

        {wishes.length > 0 && (
          <div className="mt-24">
            <h3 className="mb-10 text-center text-2xl font-semibold tracking-tight text-white/90">
              Wishes from everyone
            </h3>
            <div className="columns-1 gap-5 sm:columns-2 lg:columns-3 [&>*]:mb-5">
              {wishes.map((w, i) => (
                <motion.div
                  key={w.id}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{
                    duration: 0.55,
                    delay: (i % 6) * 0.07,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="[break-inside:avoid]"
                >
                  <GlassCard hover className="p-6">
                    <div className="mb-4 flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-accent-purple to-accent-blue text-sm font-semibold text-white">
                        {initials(w.visitor_name)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="truncate font-medium text-white">
                            {w.visitor_name}
                          </p>
                          {w.is_pinned && (
                            <Pin className="h-3.5 w-3.5 shrink-0 text-accent-violet" />
                          )}
                          {w.is_featured && (
                            <Sparkles className="h-3.5 w-3.5 shrink-0 text-accent-blue" />
                          )}
                        </div>
                        <p className="text-xs text-white/40">
                          {formatDate(w.created_at)}
                        </p>
                      </div>
                    </div>

                    <p className="text-white/85">{w.wish}</p>

                    {w.ai_reply && (
                      <div className="mt-4 rounded-2xl border border-white/5 bg-white/[0.03] p-4">
                        <p className="mb-1 text-xs font-medium text-accent-violet">
                          Aniket replied
                        </p>
                        <p className="text-sm text-white/65">{w.ai_reply}</p>
                      </div>
                    )}
                  </GlassCard>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
