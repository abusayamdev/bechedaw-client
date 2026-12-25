"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { apiFetch } from "@/lib/api-client";
import { CategoryCard, type CategoryCardData } from "@/components/cards/category-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Container } from "@/components/layout/container";

/** Popular Categories (home): first six active categories from the API. */
function PopularCategories() {
  const [cats, setCats] = React.useState<CategoryCardData[] | null>(null);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    let cancelled = false;
    apiFetch<CategoryCardData[]>("/categories")
      .then((data) => {
        if (!cancelled) setCats(Array.isArray(data) ? data.slice(0, 6) : []);
      })
      .catch((e: unknown) => {
        if (!cancelled)
          setError(e instanceof Error ? e.message : "Could not load categories.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section aria-labelledby="popular-categories-heading" className="py-12 sm:py-16">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="popular-categories-heading"
              className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl"
            >
              Popular Categories
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Browse curated second-hand essentials from verified local sellers.
            </p>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:rounded-sm"
          >
            View all categories
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>

        {error ? (
          <p role="alert" className="mt-6 rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-foreground">
            {error}
          </p>
        ) : cats === null ? (
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6" aria-busy="true">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="aspect-[16/10] w-full" />
            ))}
          </div>
        ) : cats.length === 0 ? (
          <p className="mt-6 rounded-xl border border-dashed border-input bg-surface px-6 py-12 text-center text-sm text-muted-foreground">
            Categories will appear here once the admin adds them.
          </p>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {cats.map((c) => (
              <CategoryCard key={c._id} category={c} />
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}

export { PopularCategories };
