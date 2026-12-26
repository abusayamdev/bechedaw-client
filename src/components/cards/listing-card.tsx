"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Heart, ImageOff, MapPin, Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useWishlist } from "@/components/wishlist/wishlist-provider";
import { Stars } from "@/components/reviews/stars";

/** Listing condition values from the approved data model (DAT-003). */
export type ListingCondition = "new" | "like-new" | "used" | "refurbished";

export const conditionLabels: Record<ListingCondition, string> = {
  new: "Brand new",
  "like-new": "Like new",
  used: "Used",
  refurbished: "Refurbished",
};

const conditionVariant: Record<
  ListingCondition,
  React.ComponentProps<typeof Badge>["variant"]
> = {
  new: "success",
  "like-new": "info",
  used: "warning",
  refurbished: "secondary",
};

/** Display data for a listing (API response shape, dates as strings). */
export interface ListingCardData {
  _id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  currency?: string;
  categoryName?: string;
  condition: ListingCondition;
  location: string;
  isFeatured?: boolean;
  sellerName?: string;
  views?: number;
  ratingAvg?: number;
  ratingCount?: number;
  createdAt?: string;
}

function timeAgo(iso?: string): string {
  if (!iso) return "";
  const diffMs = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diffMs / 86_400_000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

function initials(name?: string): string {
  if (!name) return "?";
  return name
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/**
 * Equal-height listing card on shadcn Card: fixed 4:3 image, condition/
 * featured badges, price, category, location, footer pinned bottom.
 * `href` is supplied by the page (details route `/listings/[id]`).
 */
function ListingCard({
  listing,
  className,
}: {
  listing: ListingCardData;
  className?: string;
}) {
  const href = `/listings/${listing._id}`;
  const { isSaved, toggle } = useWishlist();
  const saved = isSaved(listing._id);
  const image = listing.images?.[0];
  const [imageFailed, setImageFailed] = React.useState(false);
  return (
    <Card
      className={cn(
        "group h-full gap-0 overflow-hidden py-0 transition-shadow hover:shadow-md",
        className,
      )}
    >
      <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-surface-muted">
        {image && !imageFailed ? (
          <Link
            href={href}
            aria-label={`View details for ${listing.title}`}
            className="block size-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
          >
            <Image
              src={image}
              alt={listing.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-300 motion-safe:group-hover:scale-[1.03]"
              onError={() => setImageFailed(true)}
            />
          </Link>
        ) : (
          <span className="flex size-full flex-col items-center justify-center gap-1.5 text-muted-foreground">
            <ImageOff className="size-8" aria-hidden="true" />
            <span className="px-3 text-center text-xs">No photo available</span>
          </span>
        )}
        {listing.isFeatured ? (
          <div className="absolute top-3 left-3">
            <Badge variant="highlight">
              <Sparkles aria-hidden="true" />
              Featured
            </Badge>
          </div>
        ) : null}
        <button
          type="button"
          aria-pressed={saved}
          aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
          onClick={() => void toggle(listing._id)}
          className="absolute top-3 right-3 z-10 flex size-8 items-center justify-center rounded-full border border-border bg-white shadow-sm transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Heart
            aria-hidden="true"
            className={saved ? "size-4 fill-danger text-danger" : "size-4 text-muted-foreground"}
          />
        </button>
      </div>

      <CardContent className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="font-mono text-lg font-bold text-primary tabular-nums">
            {formatPrice(listing.price, listing.currency ?? "BDT")}
          </p>
          <Badge variant={conditionVariant[listing.condition]}>
            {conditionLabels[listing.condition]}
          </Badge>
        </div>

        <h3 className="line-clamp-2 text-base font-bold tracking-tight text-foreground">
          <Link
            href={href}
            className="rounded-sm transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {listing.title}
          </Link>
        </h3>

        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{listing.location}</span>
          {listing.categoryName ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="truncate">{listing.categoryName}</span>
            </>
          ) : null}
        </p>

        {listing.ratingCount && listing.ratingCount > 0 ? (
          <p className="flex items-center gap-1.5 text-sm">
            <Stars value={listing.ratingAvg ?? 0} starClassName="size-3.5" />
            <span className="font-semibold text-foreground">
              {(listing.ratingAvg ?? 0).toFixed(1)}
            </span>
            <span className="text-xs text-muted-foreground">
              ({listing.ratingCount} review{listing.ratingCount === 1 ? "" : "s"})
            </span>
          </p>
        ) : null}

        <div className="mt-auto pt-2">
          <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
            <span className="flex min-w-0 items-center gap-1.5">
              <span
                aria-hidden="true"
                className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary-soft text-[10px] font-bold text-primary"
              >
                {initials(listing.sellerName)}
              </span>
              <span className="truncate text-sm text-foreground">
                {listing.sellerName ?? "Verified seller"}
              </span>
              {listing.sellerName ? (
                <BadgeCheck
                  className="size-3.5 shrink-0 text-primary"
                  aria-label="Verified seller"
                />
              ) : null}
            </span>
            {listing.createdAt ? (
              <span className="shrink-0 text-xs text-muted-foreground">
                {timeAgo(listing.createdAt)}
              </span>
            ) : null}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

/** Card-shaped skeleton matching ListingCard geometry (no layout shift). */
function ListingCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface",
        className,
      )}
    >
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="space-y-3 p-4">
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-5 w-5/6" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-10 w-full" />
      </div>
    </div>
  );
}

export { ListingCard, ListingCardSkeleton };
