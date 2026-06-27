"use client";

import { useReducedMotion } from "framer-motion";

/** Re-export Framer's reduced-motion hook with a friendlier name. */
export function usePrefersReducedMotion(): boolean {
  return useReducedMotion() ?? false;
}
