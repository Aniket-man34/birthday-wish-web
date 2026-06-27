import type { SiteSettings, AnimationType } from "@/types";

/** Storage bucket name for all uploaded media. */
export const STORAGE_BUCKET = "media";

/** Hard limits for the wish form (kept in sync with DB constraints). */
export const WISH_NAME_MAX = 80;
export const WISH_TEXT_MAX = 500;

/** Allowed image upload formats + size cap (20 MB per spec). */
export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/avif",
];
export const MAX_IMAGE_BYTES = 20 * 1024 * 1024;

/** Default settings used when the DB row is missing (first run / fallback). */
export const DEFAULT_SETTINGS: SiteSettings = {
  id: "default",
  site_title: "Happy Birthday, Aniket",
  hero_title: "Happy Birthday, Aniket 🎉",
  hero_subtitle:
    "Thank you for being a part of my journey. Your wishes truly mean a lot to me. ❤️",
  hero_cta_primary: "Leave a Birthday Wish",
  hero_cta_secondary: "Explore My Journey",
  journey_title: "My Journey",
  journey_subtitle: "A few moments that shaped the story so far.",
  gallery_title: "Gallery",
  gallery_subtitle: "Memories worth holding onto.",
  wish_title: "Leave a Birthday Wish",
  wish_subtitle: "Your words mean the world. Send one and get an instant reply.",
  wish_placeholder: "Write your birthday wish here…",
  wish_button_text: "Send Wish",
  footer_text: "Thank you for making this birthday unforgettable ❤️",
  footer_signature: "Made with ❤️ by Aniket",
  meta_description:
    "Send Aniket a birthday wish and get an instant, heartfelt reply. A premium, cinematic birthday experience.",
  enable_particles: true,
  enable_confetti: true,
  enable_background_glow: true,
  ai_tone: "warm, sincere, and genuinely grateful",
  ai_max_words: 50,
  ai_custom_instruction: "",
  social_links: {},
  updated_at: new Date(0).toISOString(),
};

/** Human-friendly labels for the animation picker in the admin UI. */
export const ANIMATION_OPTIONS: { value: AnimationType; label: string }[] = [
  { value: "fade", label: "Fade In" },
  { value: "slide-up", label: "Slide Up" },
  { value: "slide-down", label: "Slide Down" },
  { value: "slide-left", label: "Slide Left" },
  { value: "slide-right", label: "Slide Right" },
  { value: "zoom-in", label: "Zoom In" },
  { value: "zoom-out", label: "Zoom Out" },
  { value: "blur-reveal", label: "Blur Reveal" },
  { value: "rotate", label: "Rotate Slightly" },
  { value: "floating", label: "Floating" },
  { value: "parallax", label: "Parallax" },
  { value: "scale-hover", label: "Scale on Hover" },
  { value: "tilt", label: "Tilt on Mouse Move" },
];
