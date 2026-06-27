"use client";

import { motion } from "framer-motion";
import { AnimatedImage } from "@/components/effects/AnimatedImage";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/landing/SectionHeading";
import type { SiteImage, SiteSettings } from "@/types";

interface JourneyProps {
  images: SiteImage[];
  settings: SiteSettings;
}

/**
 * The "My Journey" timeline. Images reveal one after another with their
 * admin-assigned animations, alternating sides on desktop for rhythm.
 */
export function Journey({ images, settings }: JourneyProps) {
  if (images.length === 0) return null;

  return (
    <section id="journey" className="relative px-5 py-28 sm:py-36">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          title={settings.journey_title}
          subtitle={settings.journey_subtitle}
        />

        <div className="relative space-y-24 sm:space-y-32">
          {/* Center timeline line on desktop */}
          <div className="absolute left-1/2 top-0 hidden h-full w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-white/10 to-transparent lg:block" />

          {images.map((img, i) => {
            const left = i % 2 === 0;
            return (
              <div
                key={img.id}
                className={`relative grid items-center gap-8 lg:grid-cols-2 lg:gap-16 ${
                  left ? "" : "lg:[direction:rtl]"
                }`}
              >
                <div className="lg:[direction:ltr]">
                  <AnimatedImage
                    image={img}
                    className="aspect-[4/3] w-full shadow-card"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                </div>

                <Reveal
                  className="lg:[direction:ltr]"
                  delay={0.1}
                  y={24}
                >
                  <div className="space-y-4">
                    {img.title && (
                      <h3 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                        {img.title}
                      </h3>
                    )}
                    {img.description && (
                      <p className="text-white/60">{img.description}</p>
                    )}
                    {img.quote && (
                      <blockquote className="border-l-2 border-accent-purple/60 pl-4 text-lg italic text-white/75">
                        “{img.quote}”
                      </blockquote>
                    )}
                  </div>
                </Reveal>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
