"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowDown, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ConfettiBurst } from "@/components/effects/Confetti";
import type { SiteImage, SiteSettings } from "@/types";

interface HeroProps {
  settings: SiteSettings;
  heroImage: SiteImage | null;
}

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.14, delayChildren: 0.2 } },
};
const item = {
  hidden: { opacity: 0, y: 30, filter: "blur(8px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
  },
};

/** Full-screen cinematic hero with portrait, animated entrance + confetti. */
export function Hero({ settings, heroImage }: HeroProps) {
  return (
    <section
      id="home"
      className="relative flex min-h-[100svh] flex-col items-center justify-center px-5 pt-24 text-center"
    >
      {settings.enable_confetti && <ConfettiBurst enabled />}

      <motion.div
        variants={container}
        initial="hidden"
        animate="visible"
        className="relative z-10 flex w-full max-w-4xl flex-col items-center"
      >
        {/* Portrait */}
        {heroImage && (
          <motion.div
            variants={item}
            className="mb-10 h-40 w-40 overflow-hidden rounded-full border border-white/15 shadow-glow sm:h-48 sm:w-48"
          >
            <motion.div
              initial={{ scale: 1.15 }}
              animate={{ scale: 1 }}
              transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
              className="relative h-full w-full"
            >
              <Image
                src={heroImage.image_url}
                alt={heroImage.title || "Portrait"}
                fill
                priority
                sizes="192px"
                className="object-cover"
              />
            </motion.div>
          </motion.div>
        )}

        <motion.div
          variants={item}
          className="mb-6 inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs text-white/70"
        >
          <Sparkles className="h-3.5 w-3.5 text-accent-violet" />
          A birthday to remember
        </motion.div>

        <motion.h1
          variants={item}
          className="text-balance text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl md:text-7xl"
        >
          <span className="text-gradient">{settings.hero_title}</span>
        </motion.h1>

        <motion.p
          variants={item}
          className="mt-6 max-w-2xl text-balance text-base text-white/65 sm:text-lg"
        >
          {settings.hero_subtitle}
        </motion.p>

        <motion.div
          variants={item}
          className="mt-10 flex flex-col items-center gap-4 sm:flex-row"
        >
          <a href="#wishes">
            <Button size="lg" magnetic>
              {settings.hero_cta_primary}
            </Button>
          </a>
          <a href="#journey">
            <Button size="lg" variant="secondary">
              {settings.hero_cta_secondary} →
            </Button>
          </a>
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.a
        href="#journey"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6, duration: 1 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/40"
        aria-label="Scroll to explore"
      >
        <motion.span
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.8, repeat: Infinity }}
          className="block"
        >
          <ArrowDown className="h-5 w-5" />
        </motion.span>
      </motion.a>
    </section>
  );
}
