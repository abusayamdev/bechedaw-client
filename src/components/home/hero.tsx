import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Eye, Search, ShieldCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/**
 * Home hero (HOME-001): left-aligned copy, search, dual CTA, trust points,
 * and a listing-style photo panel with a price-tag motif and a floating
 * shadcn Card. No invented platform statistics or listings.
 */
function Hero() {
  return (
    <section aria-labelledby="hero-heading" className="py-10 sm:py-14 lg:py-20">
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
        {/* Copy */}
        <div className="max-w-xl">
          <Badge variant="secondary" className="gap-1.5">
            <BadgeCheck aria-hidden="true" />
            Community marketplace for pre-owned goods
          </Badge>

          <h1
            id="hero-heading"
            className="mt-5 text-4xl font-extrabold tracking-tight text-foreground text-balance sm:text-5xl lg:text-[3.4rem] lg:leading-[1.05]"
          >
            Good things deserve a second home.
          </h1>

          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
            Buy and sell pre-owned phones, furniture, vehicles and more from
            verified sellers in your community — with secure payments on
            every order.
          </p>

          <form
            action="/browse"
            method="get"
            role="search"
            className="mt-6 flex max-w-lg gap-2"
          >
            <Label htmlFor="hero-search" className="sr-only">
              Search listings
            </Label>
            <div className="relative min-w-0 flex-1">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                id="hero-search"
                name="q"
                type="search"
                placeholder="Search products, e.g. used iPhone"
                className="pl-9"
              />
            </div>
            <Button type="submit" size="lg">
              Search
            </Button>
          </form>

          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/register">Start selling</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/browse">Browse listings</Link>
            </Button>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <li className="flex items-center gap-1.5">
              <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
              Secure payments
            </li>
            <li className="flex items-center gap-1.5">
              <BadgeCheck className="size-4 text-primary" aria-hidden="true" />
              Verified sellers
            </li>
            <li className="flex items-center gap-1.5">
              <Eye className="size-4 text-primary" aria-hidden="true" />
              Every listing reviewed
            </li>
          </ul>
        </div>

        {/* Visual panel */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="absolute -inset-0 translate-x-3 translate-y-3 rounded-xl border-2 border-primary/25"
          />
          <div className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-border shadow-sm lg:aspect-[5/4]">
            <Image
              src="https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=1400&q=80"
              alt="Rows of pre-owned clothes on racks at a community thrift store"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.02]"
            />
            {/* Price-tag motif */}
            <div
              aria-hidden="true"
              className="absolute top-4 left-4 flex -rotate-3 items-center gap-2 rounded-md bg-highlight px-3 py-1.5 text-sm font-bold text-highlight-foreground shadow-md"
            >
              <span className="size-2 rounded-full bg-surface ring-2 ring-highlight-foreground/40" />
              Pre-loved, ready again
            </div>
          </div>

          <Card className="relative z-10 mx-4 -mt-10 gap-0 py-4 sm:mx-8">
            <CardContent className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary"
              >
                <ShieldCheck className="size-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Every seller is approved first
                </p>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  Sellers pass admin verification before they can list, and
                  every listing is reviewed before it goes public.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}

export { Hero };
