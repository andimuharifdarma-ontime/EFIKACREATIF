import { HeroSection } from "@/features/public-site/components/HeroSection";
import { ServiceBandSection } from "@/features/public-site/components/ServiceBandSection";
import { EditorialScrollRibbon } from "@/features/public-site/components/EditorialScrollRibbon";
import { PortfolioShowcaseSection } from "@/features/public-site/components/PortfolioShowcaseSection";
import { ProcessBentoSection } from "@/features/public-site/components/ProcessBentoSection";
import { StudioFaqSection } from "@/features/public-site/components/StudioFaqSection";

export default function HomePage() {
  return (
    <div className="bg-[var(--pub-bg)] text-[var(--pub-ink)]">
      <HeroSection />
      <ServiceBandSection />
      <EditorialScrollRibbon />
      <PortfolioShowcaseSection />
      <ProcessBentoSection />
      <StudioFaqSection />
    </div>
  );
}
