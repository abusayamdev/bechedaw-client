import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/** Display data for a category (API response shape). */
export interface CategoryCardData {
  _id: string;
  name: string;
  description?: string | null;
  image?: string | null;
  listingCount?: number;
}

/**
 * Category tile on shadcn Card. Falls back to a branded initial tile
 * when the category has no image yet. Whole card is one link.
 */
function CategoryCard({
  category,
  className,
}: {
  category: CategoryCardData;
  className?: string;
}) {
  const href = `/categories/${category._id}`;
  return (
    <Card
      className={cn(
        "group h-full gap-0 overflow-hidden py-0 transition-shadow hover:shadow-md",
        className,
      )}
    >
      <Link
        href={href}
        className="flex h-full flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        aria-label={`Browse ${category.name} listings`}
      >
        <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden bg-primary-soft">
          {category.image ? (
            <Image
              src={category.image}
              alt=""
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-300 motion-safe:group-hover:scale-[1.03]"
            />
          ) : (
            <span
              aria-hidden="true"
              className="flex size-full items-center justify-center text-4xl font-bold text-primary"
            >
              {category.name.slice(0, 1).toUpperCase()}
            </span>
          )}
        </div>
        <CardContent className="flex flex-1 flex-col gap-1.5 p-4">
          <h3 className="text-lg font-bold tracking-tight text-foreground">
            {category.name}
          </h3>
          {category.description ? (
            <p className="line-clamp-2 text-sm text-muted-foreground">
              {category.description}
            </p>
          ) : null}
          <span className="mt-auto inline-flex items-center gap-1.5 pt-2 text-sm font-medium text-primary">
            {typeof category.listingCount === "number"
              ? `Browse ${category.listingCount} listing${category.listingCount === 1 ? "" : "s"}`
              : "Browse listings"}
            <ArrowRight
              aria-hidden="true"
              className="size-4 transition-transform motion-safe:group-hover:translate-x-0.5"
            />
          </span>
        </CardContent>
      </Link>
    </Card>
  );
}

export { CategoryCard };
