import { Suspense } from "react";

import BrowseClient from "@/components/listings/browse-client";
import { Container } from "@/components/layout/container";
import { Skeleton } from "@/components/ui/skeleton";

export default function BrowsePage() {
  return (
    <Container>
      <Suspense
        fallback={
          <div className="space-y-4 py-10 sm:py-14" aria-busy="true">
            <Skeleton className="h-9 w-64" />
            <Skeleton className="h-36 w-full" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="aspect-[4/3] w-full" />
              ))}
            </div>
          </div>
        }
      >
        <BrowseClient />
      </Suspense>
    </Container>
  );
}
