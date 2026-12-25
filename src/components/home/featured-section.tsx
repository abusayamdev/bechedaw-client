"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { apiFetchWithMeta } from "@/lib/api-client";
import { ListingCard, ListingCardSkeleton, type ListingCardData } from "@/components/cards/listing-card";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/container";

/** Featured listings (HOME-002): dynamic, skeleton + empty states. */
function FeaturedSection() {
  const [rows, setRows] = React.useState<ListingCardData[] | null>(null);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    let cancelled = false;
    apiFetchWithMeta<ListingCardData[]>("/listings?featured=true&page=1&limit=6")
      .then(({ data }) => {
        if (!cancelled) setRows(Array.isArray(data) ? data : []);
      })
      .catch((e: unknown) => {
        if (!cancelled)
          setError(e instanceof Error ? e.message : "Could not load featured listings.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section aria-labelledby="featured-heading" className="py-12 sm:py-16">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="featured-heading" className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Featured listings
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Hand-picked pre-owned items from approved sellers.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link href="/browse">
              View all listings
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>

        {error ? (
          <p role="alert" className="mt-6 rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-foreground">
            {error}
          </p>
        ) : rows === null ? (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            {Array.from({ length: 3 }).map((_, i) => (
              <ListingCardSkeleton key={i} />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-input bg-surface px-6 py-14 text-center">
            <h3 className="font-semibold text-foreground">No featured listings yet</h3>
            <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
              Featured items from verified sellers will appear here soon.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map((listing) => (
              <ListingCard key={listing._id} listing={listing} />
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}

export { FeaturedSection };
