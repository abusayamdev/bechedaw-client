"use client";

import * as React from "react";

import { apiFetch } from "@/lib/api-client";
import { CategoryCard, type CategoryCardData } from "@/components/cards/category-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Container } from "@/components/layout/container";

export default function CategoriesPage() {
  const [cats, setCats] = React.useState<CategoryCardData[] | null>(null);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    let cancelled = false;
    apiFetch<CategoryCardData[]>("/categories")
      .then((data) => {
        if (!cancelled) setCats(Array.isArray(data) ? data : []);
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
    <Container className="py-10 sm:py-14">
      <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
        Categories
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Find pre-owned items by category.
      </p>

      {error ? (
        <p role="alert" className="mt-6 rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-foreground">
          {error}
        </p>
      ) : cats === null ? (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[16/10] w-full" />
          ))}
        </div>
      ) : cats.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-input bg-surface px-6 py-12 text-center text-sm text-muted-foreground">
          No categories yet — check back soon.
        </p>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cats.map((c) => (
            <CategoryCard key={c._id} category={c} />
          ))}
        </div>
      )}
    </Container>
  );
}
