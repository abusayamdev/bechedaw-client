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
 * Home hero (HOME-001), matching the approved reference design:
 * left-aligned copy over a mint field with a diagonal green panel,
 * transparent product cutouts collaged on the right (public/images),
 * and a full-width pill search bar below. Decorative collage images
 * are aria-hidden; no platform statistics or listings are invented.
 */
const IMG = {
  sofa: "/images/a_clean_product_photo_of_a_modern_beige_fabric_sof.png",
  laptop: "/images/a_clean_product_photo_style_image_on_a_transparent.png",
  camera: "/images/a_high_resolution_product_style_photo_of_a_black_m.png",
  bicycle: "/images/a_high_resolution_studio_product_style_image_of_a.png",
  phone: "/images/a_clean_product_image_png_of_a_modern_smartphone.png",
  headphones: "/images/a_product_style_image_of_a_black_over_ear_headphon.png",
} as const;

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
      {/* Diagonal green panel (desktop) */}
      <div
        aria-hidden="true"
        className="absolute inset-y-0 right-0 hidden w-[58%] bg-primary [clip-path:polygon(32%_0,100%_0,100%_100%,0_100%)] lg:block"
      />

      <Container className="relative py-10 sm:py-14 lg:py-16">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-8">
          {/* Copy */}
          <div className="max-w-xl">
            <Badge
              variant="secondary"
              className="gap-1.5 bg-white/80 px-3 py-1.5 text-sm font-medium text-foreground shadow-sm"
            >
              <Users aria-hidden="true" />
              Bangladesh&apos;s Community Marketplace
            </Badge>

            <h1
              id="hero-heading"
              className="mt-5 text-5xl font-extrabold tracking-tight text-foreground sm:text-6xl"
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

            <p className="mt-5 max-w-md text-lg leading-relaxed text-muted-foreground">
              Buy and sell pre-owned products with ease. Discover great deals
              from people in your community.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg">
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
                className="bg-white/80"
              >
                <Link href="/register">
                  <Tag aria-hidden="true" />
                  Start Selling
                </Link>
              </Button>
            </div>

            <ul className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium text-foreground sm:divide-x sm:divide-border">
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

          {/* Product collage (decorative) */}
          <div
            aria-hidden="true"
            className="relative h-[340px] select-none sm:h-[430px] lg:h-[490px]"
          >
            <div className="absolute bottom-12 left-0 aspect-[1774/887] w-[62%]">
              <Image
                src={IMG.sofa}
                alt=""
                fill
                priority
                sizes="(max-width: 1024px) 62vw, 34vw"
                className="object-contain drop-shadow-2xl"
              />
            </div>
            <div className="absolute top-10 -right-2 aspect-[1536/1024] w-[64%] sm:right-0">
              <Image
                src={IMG.bicycle}
                alt=""
                fill
                sizes="(max-width: 1024px) 64vw, 36vw"
                className="object-contain drop-shadow-2xl"
              />
            </div>
            <div className="absolute top-24 right-0 aspect-[1536/1024] w-[60%]">
              <Image
                src={IMG.laptop}
                alt=""
                fill
                priority
                sizes="(max-width: 1024px) 60vw, 33vw"
                className="object-contain drop-shadow-2xl"
              />
            </div>
            <div className="absolute top-0 left-[42%] aspect-[1024/1536] w-[24%] rotate-3">
              <Image
                src={IMG.phone}
                alt=""
                fill
                sizes="(max-width: 1024px) 24vw, 13vw"
                className="object-contain drop-shadow-2xl"
              />
            </div>
            <div className="absolute bottom-0 left-[24%] aspect-[1536/1024] w-[40%]">
              <Image
                src={IMG.camera}
                alt=""
                fill
                sizes="(max-width: 1024px) 40vw, 22vw"
                className="object-contain drop-shadow-2xl"
              />
            </div>
            <div className="absolute right-[5%] bottom-3 hidden aspect-square w-[27%] rotate-6 sm:block">
              <Image
                src={IMG.headphones}
                alt=""
                fill
                sizes="(max-width: 1024px) 27vw, 15vw"
                className="object-contain drop-shadow-2xl"
              />
            </div>

            {/* Rotated tag pill */}
            <div className="absolute top-1 right-2 z-10 flex -rotate-6 items-center gap-2 rounded-full bg-white px-4 py-2 shadow-lg sm:right-6">
              <Recycle className="size-6 shrink-0 text-primary" aria-hidden="true" />
              <span className="text-sm leading-tight font-bold text-foreground">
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
          className="relative z-10 mt-10 flex flex-col gap-2 rounded-2xl border border-border bg-white p-2 shadow-lg sm:flex-row sm:items-center sm:rounded-full lg:mt-14"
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

          <Button type="submit" size="lg" className="rounded-full px-7">
            <Search aria-hidden="true" />
            Search
          </Button>
        </form>
      </Container>
    </section>
  );
}

export { Hero };
