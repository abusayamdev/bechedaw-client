"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Heart, MapPin, ShieldCheck, Tag, UserRound } from "lucide-react";

import { apiFetch } from "@/lib/api-client";
import { formatPrice } from "@/lib/format";
import { type ListingCardData, conditionLabels } from "@/components/cards/listing-card";
import { useWishlist } from "@/components/wishlist/wishlist-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Container } from "@/components/layout/container";
import { cn } from "@/lib/utils";

export default function ListingDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [listing, setListing] = React.useState<ListingCardData | null>(null);
  const [selected, setSelected] = React.useState(0);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const { isSaved, toggle } = useWishlist();
  const saved = listing ? isSaved(listing._id) : false;

  React.useEffect(() => {
    let cancelled = false;
    apiFetch<ListingCardData>(`/listings/${id}`)
      .then((data) => {
        if (!cancelled) setListing(data);
      })
      .catch((e: unknown) => {
        if (!cancelled)
          setError(e instanceof Error ? e.message : "Could not load this listing.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <Container className="grid gap-8 py-10 sm:py-14 lg:grid-cols-2" aria-busy="true">
        <Skeleton className="aspect-[4/3] w-full" />
        <div className="space-y-4">
          <Skeleton className="h-9 w-3/4" />
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-24 w-full" />
        </div>
      </Container>
    );
  }

  if (error || !listing) {
    return (
      <Container className="py-16">
        <div className="mx-auto max-w-md rounded-xl border border-dashed border-input bg-surface px-6 py-12 text-center">
          <h1 className="text-lg font-bold text-foreground">Listing not available</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {error || "This listing may have been sold or removed."}
          </p>
          <Button asChild className="mt-5">
            <Link href="/browse">Browse listings</Link>
          </Button>
        </div>
      </Container>
    );
  }

  const images = listing.images?.length ? listing.images : [];

  return (
    <Container className="py-10 sm:py-14">
      <Link href="/browse" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
        ← Back to listings
      </Link>

      <div className="mt-4 grid gap-8 lg:grid-cols-2">
        <div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-surface-muted">
            {images[selected] ? (
              <Image
                src={images[selected]}
                alt={listing.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            ) : null}
            <div className="absolute top-3 left-3 flex gap-2">
              <Badge variant="secondary">{conditionLabels[listing.condition]}</Badge>
              {listing.isFeatured ? <Badge variant="highlight">Featured</Badge> : null}
            </div>
          </div>
          {images.length > 1 ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {images.map((src, i) => (
                <button
                  key={`${src}-${i}`}
                  type="button"
                  onClick={() => setSelected(i)}
                  aria-label={`View image ${i + 1}`}
                  aria-pressed={selected === i}
                  className={cn(
                    "relative size-20 overflow-hidden rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    selected === i ? "border-primary ring-2 ring-primary/40" : "border-border hover:border-primary/60",
                  )}
                >
                  <Image src={src} alt="" fill sizes="80px" className="object-cover" />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div>
          <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            {listing.categoryName ?? "Listing"}
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            {listing.title}
          </h1>
          <p className="mt-3 text-3xl font-bold text-primary">
            {formatPrice(listing.price, listing.currency ?? "BDT")}
          </p>

          <Card className="mt-5 gap-0 py-0">
            <CardContent className="space-y-2.5 p-4 text-sm">
              <p className="flex items-center gap-2">
                <MapPin className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span className="font-medium">Location:</span> {listing.location}
              </p>
              <p className="flex items-center gap-2">
                <Tag className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span className="font-medium">Condition:</span> {conditionLabels[listing.condition]}
              </p>
              <p className="flex items-center gap-2">
                <UserRound className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span className="font-medium">Sold by:</span> {listing.sellerName ?? "Verified seller"}
              </p>
            </CardContent>
          </Card>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Button size="lg" className="w-full sm:w-auto" asChild>
              <Link href={`/checkout/${listing._id}`}>Buy Now</Link>
            </Button>
            <Button
              type="button"
              size="lg"
              variant="outline"
              className="w-full sm:w-auto"
              aria-pressed={saved}
              onClick={() => void toggle(listing._id)}
            >
              <Heart
                aria-hidden="true"
                className={saved ? "fill-danger text-danger" : undefined}
              />
              {saved ? "Saved to wishlist" : "Save to wishlist"}
            </Button>
          </div>

          <p className="mt-4 flex items-start gap-2 text-sm text-muted-foreground">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            Stay safe: meet in a public place, check the item before paying,
            and never pay in advance outside Bechedaw checkout.
          </p>
        </div>
      </div>

      <section aria-labelledby="listing-desc-heading" className="mt-10 max-w-3xl">
        <h2 id="listing-desc-heading" className="text-xl font-bold text-foreground">
          Description
        </h2>
        <p className="mt-3 leading-relaxed whitespace-pre-line text-foreground">
          {listing.description}
        </p>
      </section>
    </Container>
  );
}
