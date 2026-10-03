import HeroSection from "@/components/marketing/hero-section";
import ImageTabs from "@/components/marketing/image-tabs";
import FeaturesSection from "@/components/marketing/features-section";
import Testimonials from "@/components/marketing/testimonials";
import PricingPlans from "@/components/marketing/pricing-plans";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <main className="flex-1">
        {/* Hero Section */}
        <HeroSection />

        {/* Hero Images Section with Tabs */}
        <ImageTabs />

        {/* Features Section */}
        <FeaturesSection />

        {/* Testimonials Section */}
        <Testimonials />

        {/* Pricing Section */}
        {/* <PricingPlans /> */}
      </main>
    </div>
  );
}
