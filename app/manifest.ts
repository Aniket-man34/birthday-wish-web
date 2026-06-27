import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AI Birthday Website",
    short_name: "Birthday",
    description: "A premium, cinematic birthday experience.",
    start_url: "/",
    display: "standalone",
    background_color: "#06060A",
    theme_color: "#8B5CF6",
    icons: [{ src: "/favicon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
