import { FeaturedSection } from "@/components/home/featured-section";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { PopularCategories } from "@/components/home/popular-categories";
import { SellCta } from "@/components/home/sell-cta";
import { Testimonials } from "@/components/home/testimonials";
import { WhyChoose } from "@/components/home/why-choose";

// Home page sections, top to bottom.
export default function HomePage() {
  return (
    <>
      <Hero />
      <PopularCategories />
      <FeaturedSection />
      <HowItWorks />
      <WhyChoose />
      <Testimonials />
      <SellCta />
    </>
  );
}
