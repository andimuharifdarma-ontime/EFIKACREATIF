import { HeroSection } from "@/features/public-site/components/HeroSection";
import { ClientLogoMarquee } from "@/features/public-site/components/ClientLogoMarquee";
import { ServiceBandSection } from "@/features/public-site/components/ServiceBandSection";
import { EditorialScrollRibbon } from "@/features/public-site/components/EditorialScrollRibbon";
import { BrandDirectionLab } from "@/features/public-site/components/BrandDirectionLab";
import { PortfolioShowcaseSection } from "@/features/public-site/components/PortfolioShowcaseSection";
import { ProcessBentoSection } from "@/features/public-site/components/ProcessBentoSection";
import { StudioFaqSection } from "@/features/public-site/components/StudioFaqSection";

export default function HomePage() {
  return (
    <div className="bg-[var(--pub-bg)] text-[var(--pub-ink)]">
      <HeroSection />
      <ClientLogoMarquee />
      <ServiceBandSection />
      <EditorialScrollRibbon />
      <PortfolioShowcaseSection />
      <BrandDirectionLab />
      <ProcessBentoSection />
      <StudioFaqSection />
    </div>
  );
}
