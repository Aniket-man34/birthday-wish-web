"use client";

import { motion } from "framer-motion";

/** Lightweight dependency-free bar chart for daily submissions. */
export function BarChart({
  data,
}: {
  data: { date: string; count: number }[];
}) {
  const max = Math.max(1, ...data.map((d) => d.count));

  return (
    <div className="flex h-48 items-end gap-1.5">
      {data.map((d, i) => {
        const height = (d.count / max) * 100;
        const label = new Date(d.date).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        });
        return (
          <div key={d.date} className="group flex flex-1 flex-col items-center gap-2">
            <div className="relative flex w-full flex-1 items-end">
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: `${height}%` }}
                transition={{ duration: 0.6, delay: i * 0.03, ease: [0.22, 1, 0.36, 1] }}
                className="w-full rounded-t-md bg-gradient-to-t from-accent-purple/40 to-accent-blue/80"
                style={{ minHeight: d.count > 0 ? 4 : 0 }}
              >
                <span className="absolute -top-6 left-1/2 hidden -translate-x-1/2 rounded bg-black/80 px-1.5 py-0.5 text-[10px] group-hover:block">
                  {d.count}
                </span>
              </motion.div>
            </div>
            <span className="rotate-45 text-[9px] text-white/30 sm:rotate-0">
              {label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
