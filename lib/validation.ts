import { z } from "zod";
import { WISH_NAME_MAX, WISH_TEXT_MAX } from "@/lib/constants";

/** Validation for a public birthday-wish submission. */
export const wishSchema = z.object({
  visitor_name: z
    .string()
    .trim()
    .min(1, "Please enter your name.")
    .max(WISH_NAME_MAX, `Name must be ${WISH_NAME_MAX} characters or fewer.`),
  wish: z
    .string()
    .trim()
    .min(2, "Please write a wish.")
    .max(WISH_TEXT_MAX, `Wish must be ${WISH_TEXT_MAX} characters or fewer.`),
});

export type WishInput = z.infer<typeof wishSchema>;

/** Validation for image metadata edits in the admin panel. */
export const imageMetaSchema = z.object({
  id: z.string().uuid(),
  title: z.string().max(120).nullable().optional(),
  description: z.string().max(600).nullable().optional(),
  quote: z.string().max(280).nullable().optional(),
  category: z.enum(["hero", "journey", "gallery", "featured", "background"]),
  animation_type: z.enum([
    "fade",
    "slide-up",
    "slide-down",
    "slide-left",
    "slide-right",
    "zoom-in",
    "zoom-out",
    "blur-reveal",
    "rotate",
    "floating",
    "parallax",
    "scale-hover",
    "tilt",
  ]),
  animation_duration: z.number().min(0.1).max(5),
  animation_delay: z.number().min(0).max(3),
  animation_trigger: z.enum(["load", "scroll", "hover"]),
  parallax_speed: z.number().min(0).max(2),
  hover_scale: z.number().min(1).max(1.5),
  display_order: z.number().int().min(0),
  is_featured: z.boolean(),
  is_visible: z.boolean(),
});

export type ImageMetaInput = z.infer<typeof imageMetaSchema>;
