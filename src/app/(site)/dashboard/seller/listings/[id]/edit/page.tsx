"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";

import { apiFetch, apiFetchWithMeta } from "@/lib/api-client";
import { ListingForm, type ListingFormValues } from "@/components/listings/listing-form";
import type { ListingCardData } from "@/components/cards/listing-card";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function EditListingPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [categories, setCategories] = React.useState<{ _id: string; name: string }[]>([]);
  const [initial, setInitial] = React.useState<ListingFormValues | null>(null);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [cats, mine] = await Promise.all([
          apiFetch<{ _id: string; name: string }[]>("/categories"),
          apiFetchWithMeta<ListingCardData[]>("/listings/seller/listings?page=1&limit=50"),
        ]);
        if (cancelled) return;
        setCategories(Array.isArray(cats) ? cats : []);
        const found = (mine.data ?? []).find((l) => l._id === id);
        if (!found) {
          setError("Listing not found in your listings.");
          return;
        }
        setInitial({
          title: found.title,
          description: found.description,
          images: found.images ?? [],
          price: found.price,
          categoryId: (found as unknown as { categoryId?: string }).categoryId ?? "",
          condition: found.condition,
          location: found.location,
        });
      } catch (e) {
        if (!cancelled)
          setError(e instanceof Error ? e.message : "Could not load this listing.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function handleSave(values: ListingFormValues) {
    await apiFetch(`/listings/${id}`, {
      method: "PATCH",
      body: JSON.stringify(values),
    });
    router.push("/dashboard/seller/listings");
  }

  if (error) {
    return (
      <p role="alert" className="max-w-md rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-foreground">
        {error}
      </p>
    );
  }

  if (!initial) {
    return (
      <Card className="max-w-2xl gap-0 py-0" aria-busy="true">
        <CardContent className="space-y-3 p-5 sm:p-6">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-10 w-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="max-w-2xl gap-0 py-0">
      <CardContent className="p-5 sm:p-6">
        <p className="mb-4 text-sm text-muted-foreground">
          Editing an approved listing sends it back for admin review.
        </p>
        <ListingForm
          categories={categories}
          initial={initial}
          submitLabel="Save changes"
          onSubmit={handleSave}
        />
      </CardContent>
    </Card>
  );
}
