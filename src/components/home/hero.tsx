import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CreditCard,
  Recycle,
  Search,
  ShieldCheck,
  Star,
  Tag,
  Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/container";

/**
 * Home hero. The banner image already has empty space on the left;
 * the copy sits there and the products show on the right.
 * Uses the supplied wide banner image (public/images/heorimage.png):
 * products sit on the right of the image, copy over its empty left field.
 * No platform statistics or listings are invented.
 */
function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative overflow-hidden bg-primary-soft/50"
    >
      {/* Wide banner as full-bleed background at every size: copy sits
          on its empty left field, products show on the right. */}
      <Image
        src="/images/heorimage.png"
        alt="Pre-owned sofa, laptop, smartphone, camera, headphones, shoe and bicycle"
        fill
        priority
        sizes="100vw"
        className="object-cover object-[72%_center] sm:object-[68%_center]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/60 to-transparent lg:from-background/80 lg:via-background/45"
      />

      <Container className="relative py-8 sm:py-14 lg:py-16">
        <div className="grid items-center gap-4 sm:gap-10 lg:grid-cols-2 lg:gap-8">
          {/* Copy */}
          <div className="max-w-xl">
            <Badge
              variant="secondary"
              className="gap-1.5 bg-white/80 px-3 py-1.5 text-xs font-medium whitespace-normal text-foreground shadow-sm sm:text-sm sm:whitespace-nowrap"
            >
              <Users aria-hidden="true" />
              Bangladesh&apos;s Community Marketplace
            </Badge>

            <h1
              id="hero-heading"
              className="mt-4 text-3xl font-extrabold tracking-tight text-foreground sm:mt-5 sm:text-5xl lg:text-6xl"
            >
              Give Items a
              <br />
              <span className="relative inline-block whitespace-nowrap text-primary">
                Second Life.
                <svg
                  aria-hidden="true"
                  viewBox="0 0 220 12"
                  preserveAspectRatio="none"
                  className="absolute -bottom-2 left-0 h-3 w-full text-highlight"
                >
                  <path
                    d="M3 9C60 3 160 3 217 8"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground sm:mt-5 sm:text-lg lg:max-w-sm">
              Buy and sell pre-owned products with ease. Discover great deals
              from people in your community.
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:mt-7 sm:flex-row sm:flex-wrap">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link href="/browse">
                  <Search aria-hidden="true" />
                  Explore Listings
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="w-full bg-white sm:w-auto"
              >
                <Link href="/register">
                  <Tag aria-hidden="true" />
                  Start Selling
                </Link>
              </Button>
            </div>

            <ul className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-medium whitespace-nowrap text-foreground sm:mt-8 sm:gap-x-5 sm:divide-x sm:divide-border lg:flex-nowrap lg:text-[13px] xl:text-sm">
              <li className="flex items-center gap-1.5 sm:pr-5">
                <ShieldCheck
                  className="size-4.5 text-primary"
                  aria-hidden="true"
                />
                Verified Sellers
              </li>
              <li className="flex items-center gap-1.5 sm:px-5">
                <CreditCard
                  className="size-4.5 text-primary"
                  aria-hidden="true"
                />
                Secure Payments
              </li>
              <li className="flex items-center gap-1.5 sm:pl-5">
                <Star className="size-4.5 text-primary" aria-hidden="true" />
                Community Reviews
              </li>
            </ul>
          </div>

          {/* Visual spacer: the banner image is the section background
              at every size, so small screens look like desktop. This
              column only carries the sticker. */}
          <div className="relative min-h-16 sm:min-h-24 lg:mt-0 lg:min-h-[440px]">
            <div
              aria-hidden="true"
              className="absolute top-3 right-3 flex -rotate-6 items-center gap-2 rounded-full bg-white px-3 py-1.5 shadow-lg sm:px-4 sm:py-2 lg:top-0 lg:right-6"
            >
              <Recycle className="size-5 shrink-0 text-primary sm:size-6" aria-hidden="true" />
              <span className="text-xs leading-tight font-bold text-foreground sm:text-sm">
                Buy &amp; Sell
                <br />
                Pre-Owned
              </span>
            </div>
          </div>
        </div>

      </Container>
    </section>
  );
}

export { Hero };
