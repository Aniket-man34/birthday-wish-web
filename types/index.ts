/**
 * Shared domain types for the AI Birthday Website.
 * These mirror the Postgres schema (see supabase/migrations).
 */

export type WishStatus = "pending" | "approved" | "rejected";

export interface Wish {
  id: string;
  visitor_name: string;
  wish: string;
  ai_reply: string | null;
  status: WishStatus;
  is_pinned: boolean;
  is_featured: boolean;
  created_at: string;
  approved_at: string | null;
}

export type ImageCategory =
  | "hero"
  | "journey"
  | "gallery"
  | "featured"
  | "background";

export type AnimationType =
  | "fade"
  | "slide-up"
  | "slide-down"
  | "slide-left"
  | "slide-right"
  | "zoom-in"
  | "zoom-out"
  | "blur-reveal"
  | "rotate"
  | "floating"
  | "parallax"
  | "scale-hover"
  | "tilt";

export type AnimationTrigger = "load" | "scroll" | "hover";

export interface SiteImage {
  id: string;
  image_url: string;
  storage_path: string;
  title: string | null;
  description: string | null;
  quote: string | null;
  category: ImageCategory;
  animation_type: AnimationType;
  animation_duration: number;
  animation_delay: number;
  animation_trigger: AnimationTrigger;
  parallax_speed: number;
  hover_scale: number;
  display_order: number;
  is_featured: boolean;
  is_visible: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SocialLinks {
  instagram?: string;
  twitter?: string;
  linkedin?: string;
  github?: string;
  website?: string;
}

export interface SiteSettings {
  id: string;
  site_title: string;
  hero_title: string;
  hero_subtitle: string;
  hero_cta_primary: string;
  hero_cta_secondary: string;
  journey_title: string;
  journey_subtitle: string;
  gallery_title: string;
  gallery_subtitle: string;
  wish_title: string;
  wish_subtitle: string;
  wish_placeholder: string;
  wish_button_text: string;
  footer_text: string;
  footer_signature: string;
  meta_description: string;
  enable_particles: boolean;
  enable_confetti: boolean;
  enable_background_glow: boolean;
  ai_tone: string;
  ai_max_words: number;
  /** Highest-priority instruction the AI reads before every reply. */
  ai_custom_instruction: string;
  social_links: SocialLinks;
  updated_at: string;
}

export interface DashboardStats {
  totalWishes: number;
  pending: number;
  approved: number;
  rejected: number;
  pinned: number;
  featured: number;
  today: number;
}
