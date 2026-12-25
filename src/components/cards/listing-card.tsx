import Image from "next/image";
import Link from "next/link";
import { MapPin, Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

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
  const image = listing.images?.[0];
  return (
    <Card
      className={cn(
        "group h-full gap-0 overflow-hidden py-0 transition-shadow hover:shadow-md",
        className,
      )}
    >
      <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-surface-muted">
        {image ? (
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
            />
          </Link>
        ) : null}
        <div className="absolute top-3 left-3 flex gap-2">
          <Badge variant={conditionVariant[listing.condition]}>
            {conditionLabels[listing.condition]}
          </Badge>
          {listing.isFeatured ? (
            <Badge variant="highlight">
              <Sparkles aria-hidden="true" />
              Featured
            </Badge>
          ) : null}
        </div>
      </div>

      <CardContent className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            {listing.categoryName ?? "Listing"}
          </span>
          <span className="inline-flex items-center gap-1 text-xs whitespace-nowrap text-muted-foreground">
            <MapPin className="size-3.5" aria-hidden="true" />
            {listing.location}
          </span>
        </div>

        <h3 className="line-clamp-2 text-lg font-bold tracking-tight text-foreground">
          <Link
            href={href}
            className="rounded-sm transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {listing.title}
          </Link>
        </h3>

        <p className="line-clamp-2 text-sm text-muted-foreground">
          {listing.description}
        </p>

        <div className="mt-auto pt-2">
          <p className="text-lg font-bold text-primary">
            {formatPrice(listing.price, listing.currency ?? "BDT")}
          </p>
          <Button asChild variant="outline" className="mt-2 w-full">
            <Link href={href}>View details</Link>
          </Button>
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
