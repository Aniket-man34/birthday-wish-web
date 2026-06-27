"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Expand } from "lucide-react";
import { SectionHeading } from "@/components/landing/SectionHeading";
import { Lightbox } from "@/components/landing/Lightbox";
import type { SiteImage, SiteSettings } from "@/types";

interface GalleryProps {
  images: SiteImage[];
  settings: SiteSettings;
}

/**
 * Asymmetrical masonry gallery. Featured images span two columns/rows.
 * Hover reveals a glass overlay; clicking opens the lightbox.
 */
export function Gallery({ images, settings }: GalleryProps) {
  const [active, setActive] = useState<number | null>(null);
  if (images.length === 0) return null;

  return (
    <section id="gallery" className="relative px-5 py-28 sm:py-36">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          title={settings.gallery_title}
          subtitle={settings.gallery_subtitle}
        />

        <div className="columns-2 gap-4 sm:columns-3 [&>*]:mb-4">
          {images.map((img, i) => {
            const featured = img.is_featured;
            return (
              <motion.button
                key={img.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{
                  duration: 0.6,
                  delay: (i % 6) * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                onClick={() => setActive(i)}
                className={`group relative block w-full overflow-hidden rounded-3xl shadow-card ${
                  featured ? "sm:[break-inside:avoid]" : ""
                }`}
                aria-label={`Open ${img.title || "image"}`}
              >
                <div
                  className={`relative w-full ${
                    featured ? "aspect-[3/4]" : "aspect-square"
                  }`}
                >
                  <Image
                    src={img.image_url}
                    alt={img.title || "Gallery image"}
                    fill
                    loading="lazy"
                    sizes="(max-width: 640px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
                {/* Glass hover overlay */}
                <div className="absolute inset-0 flex items-end justify-between bg-gradient-to-t from-black/70 via-black/10 to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <span className="text-sm font-medium text-white">
                    {img.title}
                  </span>
                  <span className="rounded-full glass p-2">
                    <Expand className="h-4 w-4 text-white" />
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      <Lightbox
        images={images}
        index={active}
        onClose={() => setActive(null)}
        onNavigate={setActive}
      />
    </section>
  );
}
