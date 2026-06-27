import type { Variant, Variants } from "framer-motion";
import type { AnimationType } from "@/types";

/**
 * Translates an admin-configured animation type into Framer Motion `hidden`
 * and `visible` variant states. Duration/delay are applied by the caller.
 */
export function getEntranceVariants(type: AnimationType): Variants {
  const base = (hidden: Variant): Variants => ({
    hidden,
    visible: {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      rotate: 0,
      filter: "blur(0px)",
    },
  });

  switch (type) {
    case "fade":
      return base({ opacity: 0 });
    case "slide-up":
      return base({ opacity: 0, y: 60 });
    case "slide-down":
      return base({ opacity: 0, y: -60 });
    case "slide-left":
      return base({ opacity: 0, x: 60 });
    case "slide-right":
      return base({ opacity: 0, x: -60 });
    case "zoom-in":
      return base({ opacity: 0, scale: 0.8 });
    case "zoom-out":
      return base({ opacity: 0, scale: 1.2 });
    case "blur-reveal":
      return base({ opacity: 0, filter: "blur(20px)", scale: 1.04 });
    case "rotate":
      return base({ opacity: 0, rotate: -6, scale: 0.96 });
    case "floating":
    case "parallax":
    case "scale-hover":
    case "tilt":
      // These are continuous / interaction-driven; entrance is a soft fade.
      return base({ opacity: 0, y: 24 });
    default:
      return base({ opacity: 0, y: 24 });
  }
}

/** Whether the animation type implies a continuous floating loop. */
export function isFloating(type: AnimationType): boolean {
  return type === "floating";
}
