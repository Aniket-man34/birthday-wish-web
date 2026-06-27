"use client";

import { motion } from "framer-motion";
import { Instagram, Twitter, Linkedin, Github, Globe } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import type { SiteSettings } from "@/types";

const ICONS = {
  instagram: Instagram,
  twitter: Twitter,
  linkedin: Linkedin,
  github: Github,
  website: Globe,
} as const;

/** Minimal footer that fades into view at the end of the page. */
export function Footer({ settings }: { settings: SiteSettings }) {
  const links = settings.social_links ?? {};
  const entries = Object.entries(links).filter(([, v]) => Boolean(v)) as [
    keyof typeof ICONS,
    string,
  ][];

  return (
    <footer className="relative px-5 py-24 text-center">
      <Reveal>
        <motion.p className="mx-auto max-w-2xl text-balance text-2xl font-medium text-white/90 sm:text-3xl">
          {settings.footer_text}
        </motion.p>

        {entries.length > 0 && (
          <div className="mt-8 flex items-center justify-center gap-4">
            {entries.map(([key, href]) => {
              const Icon = ICONS[key] ?? Globe;
              return (
                <a
                  key={key}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full glass p-3 text-white/60 transition-all duration-300 hover:scale-110 hover:text-white"
                  aria-label={key}
                >
                  <Icon className="h-5 w-5" />
                </a>
              );
            })}
          </div>
        )}

        <p className="mt-10 text-sm text-white/35">{settings.footer_signature}</p>
      </Reveal>
    </footer>
  );
}
