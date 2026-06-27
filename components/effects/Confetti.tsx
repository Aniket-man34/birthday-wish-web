"use client";

import { useEffect } from "react";
import confetti from "canvas-confetti";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

/** Fires a tasteful confetti burst once on mount (used on the hero / wish success). */
export function ConfettiBurst({ enabled = true }: { enabled?: boolean }) {
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!enabled || reduced) return;
    const colors = ["#8B5CF6", "#3B82F6", "#A78BFA", "#ffffff"];
    const end = Date.now() + 900;

    const frame = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 60,
        origin: { x: 0 },
        colors,
        scalar: 0.9,
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 60,
        origin: { x: 1 },
        colors,
        scalar: 0.9,
      });
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();
  }, [enabled, reduced]);

  return null;
}

/** Imperative one-shot burst, e.g. after a successful wish submission. */
export function fireConfetti() {
  confetti({
    particleCount: 120,
    spread: 75,
    origin: { y: 0.6 },
    colors: ["#8B5CF6", "#3B82F6", "#A78BFA", "#ffffff"],
  });
}
