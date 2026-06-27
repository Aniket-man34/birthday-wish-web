import type { Metadata } from "next";
import { Inter, Sora } from "next/font/google";
import "@/styles/globals.css";
import { ToastProvider } from "@/hooks/useToast";
import { getSettings } from "@/lib/data";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});
const sora = Sora({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

/** Dynamic SEO metadata sourced from the CMS settings row. */
export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: settings.site_title,
      template: `%s · ${settings.site_title}`,
    },
    description: settings.meta_description,
    keywords: ["birthday", "Aniket", "wishes", "celebration"],
    openGraph: {
      title: settings.site_title,
      description: settings.meta_description,
      url: siteUrl,
      siteName: settings.site_title,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: settings.site_title,
      description: settings.meta_description,
    },
    robots: { index: true, follow: true },
    icons: { icon: "/favicon.svg" },
    manifest: "/manifest.webmanifest",
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${sora.variable} dark`}>
      <body className="font-sans">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
