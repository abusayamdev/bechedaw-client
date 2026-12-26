"use client";

import * as React from "react";
import { Star } from "lucide-react";

import { apiFetch } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import { Stars } from "@/components/reviews/stars";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface SellerReview {
  _id: string;
  reviewerName?: string | null;
  listingTitle?: string | null;
  listingId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

/** Reviews buyers left on this seller's delivered orders, with average rating. */
export default function SellerReviewsPage() {
  const { data: session } = authClient.useSession();
  const rawUser = session?.user;
  const user = rawUser as (typeof rawUser & { sellerStatus?: string }) | undefined;
  const approved = user?.sellerStatus === "approved";

  const [rows, setRows] = React.useState<SellerReview[] | null>(null);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    if (!approved) return;
    let cancelled = false;
    apiFetch<SellerReview[]>("/reviews/seller/me")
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
  }, [approved]);

  if (!approved) {
    return (
      <p className="max-w-md rounded-lg border border-warning/30 bg-warning-soft px-4 py-3 text-sm text-foreground">
        Reviews from your buyers appear here once your seller account is
        approved and orders are delivered.
      </p>
    );
  }

  if (error) {
    return (
      <p role="alert" className="rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-foreground">
        {error}
      </p>
    );
  }
  if (rows === null) {
    return (
      <div className="space-y-3" aria-busy="true">
        <Skeleton className="h-28 w-full" />
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    );
  }

  const average =
    rows.length === 0
      ? 0
      : rows.reduce((sum, r) => sum + r.rating, 0) / rows.length;
  const fiveStar = rows.filter((r) => r.rating === 5).length;

  return (
    <div className="space-y-4">
      <Card className="gap-0 py-0">
        <CardContent className="flex flex-wrap items-center gap-4 p-4">
          <span className="flex size-12 items-center justify-center rounded-full bg-warning-soft text-warning">
            <Star className="size-6 fill-current" aria-hidden="true" />
          </span>
          <div>
            <p className="text-2xl font-bold text-foreground">
              {rows.length === 0 ? "No ratings yet" : average.toFixed(1)}
            </p>
            <Stars value={average} />
            <p className="mt-1 text-sm text-muted-foreground">
              {rows.length} review{rows.length === 1 ? "" : "s"} · {fiveStar} five-star
            </p>
          </div>
        </CardContent>
      </Card>

      {rows.length === 0 ? (
        <p className="rounded-xl border border-dashed border-input bg-surface px-6 py-12 text-center text-sm text-muted-foreground">
          No buyer reviews yet — they appear after your orders are delivered.
        </p>
      ) : (
        <div className="space-y-3">
          {rows.map((r) => (
            <Card key={r._id} className="gap-0 py-0">
              <CardContent className="space-y-1.5 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="truncate font-semibold">
                    {r.listingTitle ?? "Sold item"}
                  </p>
                  <Stars value={r.rating} starClassName="size-3.5" />
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">{r.comment}</p>
                <p className="text-xs text-muted-foreground">
                  {r.reviewerName ?? "Verified buyer"} ·{" "}
                  {new Date(r.createdAt).toLocaleDateString(undefined, {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
