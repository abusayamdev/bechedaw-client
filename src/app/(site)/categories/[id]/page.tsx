"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";

import { apiFetch, apiFetchWithMeta } from "@/lib/api-client";
import { ListingCard, ListingCardSkeleton, type ListingCardData } from "@/components/cards/listing-card";
import type { CategoryCardData } from "@/components/cards/category-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Container } from "@/components/layout/container";

export default function CategoryDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [category, setCategory] = React.useState<CategoryCardData | null>(null);
  const [rows, setRows] = React.useState<ListingCardData[] | null>(null);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [cat, listings] = await Promise.all([
          apiFetch<CategoryCardData>(`/categories/${id}`),
          apiFetchWithMeta<ListingCardData[]>(`/listings?category=${id}&page=1&limit=12`),
        ]);
        if (cancelled) return;
        setCategory(cat);
        setRows(Array.isArray(listings.data) ? listings.data : []);
      } catch (e) {
        if (!cancelled)
          setError(e instanceof Error ? e.message : "Could not load this category.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (error) {
    return (
      <Container className="py-16">
        <div className="mx-auto max-w-md rounded-xl border border-dashed border-input bg-surface px-6 py-12 text-center">
          <h1 className="text-lg font-bold text-foreground">Category not available</h1>
          <p className="mt-2 text-sm text-muted-foreground">{error}</p>
          <Link href="/categories" className="mt-5 inline-block text-sm font-semibold text-primary underline-offset-4 hover:underline">
            Browse all categories
          </Link>
        </div>
      </Container>
    );
  }

  return (
    <Container className="py-10 sm:py-14">
      <Link href="/categories" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
        ← All categories
      </Link>

      {category ? (
        <div className="mt-4 flex items-start gap-4">
          {category.image ? (
            <div className="relative hidden size-20 shrink-0 overflow-hidden rounded-xl border border-border sm:block">
              <Image src={category.image} alt="" fill sizes="80px" className="object-cover" />
            </div>
          ) : null}
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              {category.name}
            </h1>
            {category.description ? (
              <p className="mt-1 max-w-xl text-muted-foreground">{category.description}</p>
            ) : null}
            <p className="mt-1 text-sm text-muted-foreground">
              {typeof category.listingCount === "number"
                ? `${category.listingCount} approved listing${category.listingCount === 1 ? "" : "s"}`
                : ""}
            </p>
          </div>
        </div>
      ) : (
        <Skeleton className="mt-4 h-24 w-full max-w-xl" />
      )}

      {rows === null ? (
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          {Array.from({ length: 6 }).map((_, i) => (
            <ListingCardSkeleton key={i} />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <p className="mt-8 rounded-xl border border-dashed border-input bg-surface px-6 py-12 text-center text-sm text-muted-foreground">
          No approved listings in this category yet.
        </p>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((l) => (
            <ListingCard key={l._id} listing={l} />
          ))}
        </div>
      )}
    </Container>
  );
}
