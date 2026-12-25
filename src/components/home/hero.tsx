import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  CreditCard,
  MapPin,
  Recycle,
  Search,
  ShieldCheck,
  Star,
  Tag,
  Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Container } from "@/components/layout/container";

/**
 * Home hero. The banner image already has empty space on the left;
 * the copy sits there and the products show on the right.
 * Uses the supplied wide banner image (public/images/heorimage.png):
 * products sit on the right of the image, copy over its empty left field.
 * No platform statistics or listings are invented.
 */
const locations = [
  "All Locations",
  "Dhaka",
  "Chattogram",
  "Khulna",
  "Rajshahi",
  "Sylhet",
  "Barishal",
  "Rangpur",
  "Mymensingh",
];

function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative overflow-hidden bg-primary-soft/50"
    >
      {/* Desktop: wide banner as full-bleed background (products right).
          Below lg the same image renders as a block under the copy. */}
      <Image
        src="/images/heorimage.png"
        alt="Pre-owned sofa, laptop, smartphone, camera, headphones, shoe and bicycle"
        fill
        priority
        sizes="100vw"
        className="hidden object-cover object-[68%_center] lg:block"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 hidden lg:block lg:bg-gradient-to-r lg:from-background/80 lg:via-background/45 lg:to-transparent"
      />

      <Container className="relative py-8 sm:py-14 lg:py-16">
        <div className="grid items-center gap-6 sm:gap-10 lg:grid-cols-2 lg:gap-8">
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
              className="mt-4 text-4xl font-extrabold tracking-tight text-foreground sm:mt-5 sm:text-5xl lg:text-6xl"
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

          {/* Visual: image block below copy on <lg; desktop shows the
              full-bleed background through this spacer. */}
          <div className="relative mt-2 lg:mt-0 lg:min-h-[440px]">
            <div
              aria-hidden="true"
              className="relative h-52 overflow-hidden rounded-xl shadow-sm sm:h-64 lg:hidden"
            >
              <Image
                src="/images/heorimage.png"
                alt=""
                sizes="100vw"
                fill
                className="object-cover object-[70%_center]"
              />
            </div>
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

        {/* Search bar */}
        <form
          action="/browse"
          method="get"
          role="search"
          className="relative z-10 mt-8 flex flex-col gap-2 rounded-2xl border border-border bg-white p-2 shadow-lg sm:flex-row sm:items-center sm:rounded-full lg:mt-14"
        >
          <label htmlFor="hero-search" className="sr-only">
            Search for products
          </label>
          <div className="relative min-w-0 flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="hero-search"
              name="q"
              type="search"
              placeholder="Search for products (e.g. iPhone, Laptop, Furniture…)"
              className="h-11 border-0 pl-10 text-base shadow-none focus-visible:ring-0"
            />
          </div>

          <Separator orientation="vertical" className="hidden h-8 sm:block" />

          <div className="relative flex items-center gap-2 px-2 sm:min-w-44">
            <MapPin
              aria-hidden="true"
              className="size-5 shrink-0 text-muted-foreground"
            />
            <label htmlFor="hero-location" className="sr-only">
              Location
            </label>
            <select
              id="hero-location"
              name="location"
              defaultValue=""
              className="w-full appearance-none bg-transparent py-2 pr-8 text-sm font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:rounded-md"
            >
              {locations.map((loc) => (
                <option key={loc} value={loc === "All Locations" ? "" : loc}>
                  {loc}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute right-2 size-4 text-muted-foreground"
            />
          </div>

          <Button type="submit" size="lg" className="w-full rounded-full px-7 sm:w-auto">
            <Search aria-hidden="true" />
            Search
          </Button>
        </form>
      </Container>
    </section>
  );
}

export { Hero };
