import { HeroSection } from "@/features/public-site/components/HeroSection";
import { PortfolioShowcaseSection } from "@/features/public-site/components/PortfolioShowcaseSection";
import { ServiceBandSection } from "@/features/public-site/components/ServiceBandSection";
import { StudioWorkflow3DSection } from "@/features/public-site/components/StudioWorkflow3DSection";
import { StudioClosingSection } from "@/features/public-site/components/StudioClosingSection";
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
      <PortfolioShowcaseSection />
      <ServiceBandSection />
      <StudioWorkflow3DSection />
      <StudioClosingSection />
    </div>
  );
}
