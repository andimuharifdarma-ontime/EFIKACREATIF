import { HeroSection } from "@/features/public-site/components/HeroSection";
import { ServiceBandSection } from "@/features/public-site/components/ServiceBandSection";
import { PortfolioShowcaseSection } from "@/features/public-site/components/PortfolioShowcaseSection";
import { IndustryFocusSection } from "@/features/public-site/components/interactions/IndustryFocusSection";
import { ProcessBentoSection } from "@/features/public-site/components/ProcessBentoSection";
import { PaperPlaneQuickBrief } from "@/features/public-site/components/interactions/PaperPlaneQuickBrief";
import { StudioFaqSection } from "@/features/public-site/components/StudioFaqSection";
import { buildEfikaJsonLd } from "@/features/public-site/seo/efika-jsonld";

export default function HomePage() {
  const jsonLd = buildEfikaJsonLd();

  return (
    <div className="bg-[var(--pub-bg)] text-[var(--pub-ink)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HeroSection />
      <ServiceBandSection />
      <PortfolioShowcaseSection />
      <IndustryFocusSection />
      <ProcessBentoSection />
      <PaperPlaneQuickBrief />
      <StudioFaqSection />
    </div>
  );
}
