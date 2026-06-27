"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

interface GlassCardProps extends HTMLMotionProps<"div"> {
  hover?: boolean;
}

/** Reusable glassmorphism card with optional hover lift + glow. */
export function GlassCard({
  className,
  hover = false,
  children,
  ...props
}: GlassCardProps) {
  return (
    <motion.div
      className={cn(
        "glass rounded-3xl shadow-card",
        hover &&
          "transition-all duration-300 hover:-translate-y-1 hover:border-accent-purple/30 hover:shadow-card-hover",
        className,
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
}
