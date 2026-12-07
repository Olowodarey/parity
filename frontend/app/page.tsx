import { Hero } from "@/components/landing/hero";
import { MarketTicker } from "@/components/landing/market-ticker";
import { ProblemSection } from "@/components/landing/problem-section";
import { FeaturesSection } from "@/components/landing/features-section";
import { ProductDemo } from "@/components/landing/product-demo";
import { HowItWorks } from "@/components/landing/how-it-works";
import { CorporateActionSection } from "@/components/landing/corporate-action-section";
import { MethodologySection } from "@/components/landing/methodology-section";
import { DataSources } from "@/components/landing/data-sources";
import { EducationSection } from "@/components/landing/education-section";
import { FinalCta } from "@/components/landing/final-cta";

export default function Home() {
  return (
    <>
      <Hero />
      <MarketTicker />
      <ProblemSection />
      <FeaturesSection />
      <ProductDemo />
      <HowItWorks />
      <CorporateActionSection />
      <MethodologySection />
      <DataSources />
      <EducationSection />
      <FinalCta />
    </>
  );
}
