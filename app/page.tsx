import Hero from "@/components/Hero";
import FeaturesSection from "@/components/FeaturesSection";
import PricingSection from "@/components/PricingSection";

export default function Home() {
  return (
    <main className="pt-20"> {/* space for fixed navbar */}
      <Hero />
      <FeaturesSection />
      <PricingSection />
    </main>
  );
}