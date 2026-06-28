import type { NextConfig } from "next";

const supabaseHost = (() => {
  try {
    return process.env.NEXT_PUBLIC_SUPABASE_URL
      ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
      : undefined;
  } catch {
    return undefined;
  }
})();

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Required by OpenNext: produces .next/standalone so the Cloudflare bundler
  // (run via `opennextjs-cloudflare build --skipNextBuild`) has a server build
  // to package into the Worker.
  output: "standalone",
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      // Allow images served from the connected Supabase Storage bucket.
      ...(supabaseHost
        ? [
            {
              protocol: "https" as const,
              hostname: supabaseHost,
              pathname: "/storage/v1/object/public/**",
            },
          ]
        : []),
      // Fallback wildcard for any *.supabase.co project (build-time safety).
      {
        protocol: "https" as const,
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "25mb",
    },
  },
};

export default nextConfig;

// Enables Cloudflare bindings (via getCloudflareContext) during `next dev` only.
// Must NOT run during `next build`: starting workerd at build time crashes the
// Workers runtime (SQLITE_BUSY on Linux / access violation on Windows).
if (process.env.NODE_ENV === "development") {
  // Lazy import so the OpenNext/workerd code is never loaded during a build.
  import("@opennextjs/cloudflare")
    .then(({ initOpenNextCloudflareForDev }) => initOpenNextCloudflareForDev())
    .catch(() => {});
}

