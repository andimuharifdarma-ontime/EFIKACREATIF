import { HeroSection } from "@/features/public-site/components/HeroSection";
import { ServiceBandSection } from "@/features/public-site/components/ServiceBandSection";
import { PortfolioShowcaseSection } from "@/features/public-site/components/PortfolioShowcaseSection";
import { ProcessBentoSection } from "@/features/public-site/components/ProcessBentoSection";

export default function HomePage() {
  return (
    <div className="bg-[#faf8f5]">
      <HeroSection />
      <ServiceBandSection />
      <PortfolioShowcaseSection />
      <ProcessBentoSection />
    </div>
  );
}
