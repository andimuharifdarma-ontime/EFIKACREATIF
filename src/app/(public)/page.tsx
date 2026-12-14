import { HeroSection } from "@/features/public-site/components/HeroSection";
import { ClientLogoMarquee } from "@/features/public-site/components/ClientLogoMarquee";
import { ServiceBandSection } from "@/features/public-site/components/ServiceBandSection";
import { PortfolioShowcaseSection } from "@/features/public-site/components/PortfolioShowcaseSection";
import { ClientReviewsMarquee } from "@/features/public-site/components/ClientReviewsMarquee";
import { ProcessBentoSection } from "@/features/public-site/components/ProcessBentoSection";
import { StudioFaqSection } from "@/features/public-site/components/StudioFaqSection";

export default function HomePage() {
  return (
    <div className="bg-[var(--pub-bg)] text-[var(--pub-ink)]">
      <HeroSection />
      <ClientLogoMarquee />
      <ServiceBandSection />
      <PortfolioShowcaseSection />
      <ClientReviewsMarquee />
      <ProcessBentoSection />
      <StudioFaqSection />
    </div>
  );
}
