import { Hero } from "@/components/home/hero";
import { Container } from "@/components/layout/container";

/**
 * Home page (in progress): Hero section only for now.
 * Categories, featured listings, how-it-works, why-choose, testimonials
 * and CTA sections follow in subsequent steps (HOME-002…007).
 */
export default function HomePage() {
  return (
    <Container>
      <Hero />
    </Container>
  );
}
