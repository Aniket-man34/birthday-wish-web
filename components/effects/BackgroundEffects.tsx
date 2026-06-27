"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useMousePosition } from "@/hooks/useMousePosition";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

interface BackgroundEffectsProps {
  particles?: boolean;
  glow?: boolean;
}

/**
 * Ambient background: slow-drifting gradient blobs, a lightweight particle
 * field on <canvas>, and a cursor-following glow. All effects respect the
 * user's reduced-motion preference and the admin's enable/disable toggles.
 */
export function BackgroundEffects({
  particles = true,
  glow = true,
}: BackgroundEffectsProps) {
  const reduced = usePrefersReducedMotion();
  const mouse = useMousePosition();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Lightweight particle field.
  useEffect(() => {
    if (!particles || reduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const count = Math.min(70, Math.floor((width * height) / 26000));
    const dots = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.6 + 0.4,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      a: Math.random() * 0.5 + 0.1,
    }));

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", onResize);

    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      for (const d of dots) {
        d.x += d.vx;
        d.y += d.vy;
        if (d.x < 0 || d.x > width) d.vx *= -1;
        if (d.y < 0 || d.y > height) d.vy *= -1;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(167,139,250,${d.a})`;
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, [particles, reduced]);

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden>
      {/* Base gradient wash */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-charcoal to-background" />

      {glow && (
        <>
          {/* Drifting glowing blobs */}
          <div className="absolute -left-32 top-[-10%] h-[36rem] w-[36rem] rounded-full bg-accent-purple/20 blur-[120px] animate-blob-drift" />
          <div className="absolute right-[-10%] top-1/3 h-[32rem] w-[32rem] rounded-full bg-accent-blue/20 blur-[120px] animate-blob-drift [animation-delay:-7s]" />
          <div className="absolute bottom-[-15%] left-1/3 h-[30rem] w-[30rem] rounded-full bg-fuchsia-500/10 blur-[120px] animate-blob-drift [animation-delay:-14s]" />
        </>
      )}

      {particles && !reduced && (
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full opacity-70" />
      )}

      {/* Cursor-following ambient glow */}
      {glow && !reduced && (
        <motion.div
          className="absolute h-72 w-72 rounded-full bg-accent-violet/10 blur-3xl"
          animate={{ x: mouse.x - 144, y: mouse.y - 144 }}
          transition={{ type: "spring", stiffness: 50, damping: 20 }}
        />
      )}

      {/* Subtle vignette for depth */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(0,0,0,0.55))]" />
    </div>
  );
}
