"use client";

import { useRef } from "react";
import Image from "next/image";
import {
  motion,
  useScroll,
  useTransform,
  useMotionValue,
  useSpring,
} from "framer-motion";
import { getEntranceVariants, isFloating } from "@/lib/animation";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { cn } from "@/lib/utils";
import type { SiteImage } from "@/types";

interface AnimatedImageProps {
  image: SiteImage;
  className?: string;
  sizes?: string;
  priority?: boolean;
  rounded?: string;
}

/**
 * Renders a single image with the animation behaviour configured by the admin:
 * entrance variant + duration/delay/trigger, parallax on scroll, floating loop,
 * hover scale, and mouse-tilt. Fully driven by the DB row — zero hardcoding.
 */
export function AnimatedImage({
  image,
  className,
  sizes = "(max-width: 768px) 100vw, 50vw",
  priority = false,
  rounded = "rounded-3xl",
}: AnimatedImageProps) {
  const reduced = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  // Parallax: shift vertically as the element scrolls through the viewport.
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const parallaxRange = 60 * (image.parallax_speed || 0);
  const y = useTransform(
    scrollYProgress,
    [0, 1],
    [parallaxRange, -parallaxRange],
  );

  // Mouse tilt.
  const rx = useSpring(useMotionValue(0), { stiffness: 200, damping: 20 });
  const ry = useSpring(useMotionValue(0), { stiffness: 200, damping: 20 });

  const handleTilt = (e: React.MouseEvent<HTMLDivElement>) => {
    if (image.animation_type !== "tilt" || reduced) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    ry.set(px * 12);
    rx.set(-py * 12);
  };
  const resetTilt = () => {
    rx.set(0);
    ry.set(0);
  };

  const variants = getEntranceVariants(image.animation_type);
  const triggerProps =
    image.animation_trigger === "load"
      ? { initial: "hidden" as const, animate: "visible" as const }
      : {
          initial: "hidden" as const,
          whileInView: "visible" as const,
          viewport: { once: true, margin: "-60px" },
        };

  const floating = isFloating(image.animation_type) && !reduced;
  const useParallax = image.animation_type === "parallax" && !reduced;
  const useTilt = image.animation_type === "tilt" && !reduced;
  const hoverScale = image.hover_scale || 1;

  return (
    <motion.div
      ref={ref}
      className={cn("relative overflow-hidden", rounded, className)}
      style={{
        ...(useParallax ? { y } : {}),
        ...(useTilt
          ? { rotateX: rx, rotateY: ry, transformPerspective: 800 }
          : {}),
      }}
      variants={reduced ? undefined : variants}
      {...(reduced ? {} : triggerProps)}
      transition={{
        duration: image.animation_duration || 0.7,
        delay: image.animation_delay || 0,
        ease: [0.22, 1, 0.36, 1],
      }}
      onMouseMove={useTilt ? handleTilt : undefined}
      onMouseLeave={useTilt ? resetTilt : undefined}
      whileHover={hoverScale > 1 && !reduced ? { scale: hoverScale } : undefined}
    >
      <motion.div
        className="relative h-full w-full"
        animate={floating ? { y: [0, -16, 0] } : undefined}
        transition={
          floating
            ? { duration: 6, repeat: Infinity, ease: "easeInOut" }
            : undefined
        }
      >
        <Image
          src={image.image_url}
          alt={image.title || "Photo"}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
      </motion.div>
    </motion.div>
  );
}
