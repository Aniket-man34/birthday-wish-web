import {
  getSettings,
  getHeroImage,
  getJourneyImages,
  getGalleryImages,
  getApprovedWishes,
} from "@/lib/data";
import { BackgroundEffects } from "@/components/effects/BackgroundEffects";
import { LoadingScreen } from "@/components/landing/LoadingScreen";
import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { Journey } from "@/components/landing/Journey";
import { Gallery } from "@/components/landing/Gallery";
import { WishSection } from "@/components/wish/WishWall";
import { Footer } from "@/components/landing/Footer";

// Always render fresh so admin changes appear instantly (no redeploy).
export const dynamic = "force-dynamic";

export default async function HomePage() {
  // Fetch all dynamic content in parallel.
  const [settings, heroImage, journey, gallery, wishes] = await Promise.all([
    getSettings(),
    getHeroImage(),
    getJourneyImages(),
    getGalleryImages(),
    getApprovedWishes(),
  ]);

  return (
    <>
      <LoadingScreen />
      <BackgroundEffects
        particles={settings.enable_particles}
        glow={settings.enable_background_glow}
      />
      <Navbar siteTitle={settings.site_title} />

      <main>
        <Hero settings={settings} heroImage={heroImage} />
        <Journey images={journey} settings={settings} />
        <Gallery images={gallery} settings={settings} />
        <WishSection settings={settings} wishes={wishes} />
      </main>

      <Footer settings={settings} />
    </>
  );
}
