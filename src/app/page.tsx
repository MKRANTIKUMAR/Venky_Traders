import { headers } from "next/headers";
import { HeroSection } from "@/components/hero/HeroSection";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { AboutSection } from "@/components/sections/AboutSection";
import { ProductPreview } from "@/components/sections/ProductPreview";
import { BrandIntroduction } from "@/components/sections/BrandIntroduction";
import { CropFinderPreview } from "@/components/sections/CropFinderPreview";
import { ContactSection } from "@/components/sections/ContactSection";
import { BotanicalBackdrop } from "@/components/three/BotanicalBackdrop";
import { shopSchema } from "@/config/business";

export default async function HomePage() {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <>
      <script
        type="application/ld+json"
        nonce={nonce}
        dangerouslySetInnerHTML={{ __html: JSON.stringify(shopSchema).replace(/</g, "\\u003c") }}
      />
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <Navbar />
      <BotanicalBackdrop>
        <main id="main-content">
          <HeroSection />
          <AboutSection />
          <ProductPreview />
          <BrandIntroduction />
          <CropFinderPreview />
          <ContactSection />
        </main>
        <Footer />
      </BotanicalBackdrop>
    </>
  );
}
