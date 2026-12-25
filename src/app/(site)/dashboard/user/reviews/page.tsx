"use client";

import * as React from "react";
import { Star } from "lucide-react";

import { apiFetch } from "@/lib/api-client";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface MyReview {
  _id: string;
  listingTitle?: string | null;
  rating: number;
  comment: string;
  moderationState: string;
  createdAt: string;
}

export default function UserReviewsPage() {
  const [rows, setRows] = React.useState<MyReview[] | null>(null);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    let cancelled = false;
    apiFetch<MyReview[]>("/reviews/me")
      .then((data) => {
        if (!cancelled) setRows(Array.isArray(data) ? data : []);
      })
      .catch((e: unknown) => {
        if (!cancelled)
          setError(e instanceof Error ? e.message : "Could not load your reviews.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) {
    return (
      <p role="alert" className="rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-foreground">
        {error}
      </p>
    );
  }
  if (rows === null) {
    return (
      <div className="space-y-4" aria-busy="true">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    );
  }
  if (rows.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-input bg-surface px-6 py-12 text-center text-sm text-muted-foreground">
        You haven&apos;t reviewed any orders yet.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {rows.map((r) => (
        <Card key={r._id} className="gap-0 py-0">
          <CardContent className="flex items-start justify-between gap-3 p-4">
            <div className="min-w-0 space-y-1">
              <p className="truncate font-semibold">{r.listingTitle ?? "Reviewed item"}</p>
              <p className="text-sm text-muted-foreground">{r.comment}</p>
              <p className="text-xs text-muted-foreground">
                {new Date(r.createdAt).toLocaleDateString()}
                {r.moderationState === "removed" ? " · removed by moderation" : ""}
              </p>
            </div>
            <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-warning">
              <Star className="size-4 fill-current" aria-hidden="true" />
              {r.rating}
            </span>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
