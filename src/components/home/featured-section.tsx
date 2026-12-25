"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, SearchX } from "lucide-react";

import { apiFetchWithMeta } from "@/lib/api-client";
import { ListingCard, ListingCardSkeleton, type ListingCardData } from "@/components/cards/listing-card";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/container";
import { cn } from "@/lib/utils";

/**
 * Featured listings loaded from the API. Category pills filter the
 * featured set client-side; skeleton and empty states included.
 */
function FeaturedSection() {
  const [rows, setRows] = React.useState<ListingCardData[] | null>(null);
  const [error, setError] = React.useState("");
  const [activeCategory, setActiveCategory] = React.useState("all");

  React.useEffect(() => {
    let cancelled = false;
    apiFetchWithMeta<ListingCardData[]>("/listings?featured=true&page=1&limit=8")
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

  const pillCategories = React.useMemo(() => {
    if (!rows) return [];
    return [...new Set(rows.map((r) => r.categoryName).filter(Boolean))] as string[];
  }, [rows]);

  const visible =
    rows === null
      ? null
      : activeCategory === "all"
        ? rows
        : rows.filter((r) => r.categoryName === activeCategory);

  return (
    <section aria-labelledby="featured-heading" className="bg-primary-soft/40 py-12 sm:py-16">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2
              id="featured-heading"
              className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl"
            >
              Featured Listings
            </h2>
            <p className="mt-1 text-sm text-muted-foreground" aria-live="polite">
              {rows === null
                ? "Loading featured listings…"
                : `Showing ${visible?.length ?? 0} verified listing${visible?.length === 1 ? "" : "s"} across Bangladesh`}
            </p>
          </div>

          {pillCategories.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter featured listings by category">
              <button
                type="button"
                aria-pressed={activeCategory === "all"}
                onClick={() => setActiveCategory("all")}
                className={cn(
                  "rounded-full px-4 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  activeCategory === "all"
                    ? "bg-primary text-primary-foreground"
                    : "border border-input bg-surface text-foreground hover:border-primary",
                )}
              >
                All
              </button>
              {pillCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={activeCategory === cat}
                  onClick={() => setActiveCategory(cat)}
                  className={cn(
                    "rounded-full px-4 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    activeCategory === cat
                      ? "bg-primary text-primary-foreground"
                      : "border border-input bg-surface text-foreground hover:border-primary",
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {error ? (
          <p role="alert" className="mt-6 rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-foreground">
            {error}
          </p>
        ) : visible === null ? (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true">
            {Array.from({ length: 4 }).map((_, i) => (
              <ListingCardSkeleton key={i} />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div className="mt-6 flex flex-col items-center gap-3 rounded-xl border border-dashed border-input bg-surface px-6 py-14 text-center">
            <SearchX className="size-10 text-muted-foreground" aria-hidden="true" />
            <h3 className="font-semibold text-foreground">No featured listings match this filter</h3>
            <p className="max-w-sm text-sm text-muted-foreground">
              Try another category, or browse all listings instead.
            </p>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setActiveCategory("all")}>
                Clear filters
              </Button>
              <Button asChild>
                <Link href="/browse">
                  Browse all
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {visible.map((listing) => (
              <ListingCard key={listing._id} listing={listing} />
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}

export { FeaturedSection };
