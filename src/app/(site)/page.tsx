import { FeaturedSection } from "@/components/home/featured-section";
import { Hero } from "@/components/home/hero";
import { PopularCategories } from "@/components/home/popular-categories";

// Home page: hero first, more sections are added below it as they are built.
export default function HomePage() {
  return (
    <>
      <Hero />
      <PopularCategories />
      <FeaturedSection />
    </>
  );
}
