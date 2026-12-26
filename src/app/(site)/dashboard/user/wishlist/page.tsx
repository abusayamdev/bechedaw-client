"use client";

import * as React from "react";
import { Heart } from "lucide-react";

import { apiFetch } from "@/lib/api-client";
import { ListingCard, ListingCardSkeleton, type ListingCardData } from "@/components/cards/listing-card";
import { useWishlist } from "@/components/wishlist/wishlist-provider";

/** Saved listings for the signed-in user; the heart on each card removes it. */
export default function WishlistPage() {
  const { ids, ready } = useWishlist();
  const [rows, setRows] = React.useState<ListingCardData[] | null>(null);
  const [error, setError] = React.useState("");

  const idList = React.useMemo(() => [...ids].sort(), [ids]);

  React.useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    (async () => {
      try {
        if (idList.length === 0) {
          if (!cancelled) {
            setError("");
            setRows([]);
          }
          return;
        }
        const qs = new URLSearchParams({ page: "1", limit: "50" });
        idList.forEach((id) => qs.append("ids", id));
        const data = await apiFetch<ListingCardData[]>(`/listings/wishlist?${qs}`);
        if (!cancelled) {
          setError("");
          setRows(Array.isArray(data) ? data : []);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Could not load your wishlist.");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [ready, idList]);

  if (error) {
    return (
      <p role="alert" className="rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-foreground">
        {error}
      </p>
    );
  }
  if (!ready || rows === null) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
        {Array.from({ length: 3 }).map((_, i) => (
          <ListingCardSkeleton key={i} />
        ))}
      </div>
    );
  }
  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-input bg-surface px-6 py-14 text-center">
        <Heart className="size-10 text-muted-foreground" aria-hidden="true" />
        <h2 className="font-semibold">Your wishlist is empty</h2>
        <p className="max-w-sm text-sm text-muted-foreground">
          Tap the heart on any listing and it will appear here for later.
        </p>
      </div>
    );
  }

  const unavailable = ids.size - rows.length;

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        {rows.length} saved listing{rows.length === 1 ? "" : "s"} — tap the heart again to remove an item.
        {unavailable > 0
          ? ` ${unavailable} saved item${unavailable === 1 ? " is" : "s are"} no longer available.`
          : ""}
      </p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((l) => (
          <ListingCard key={l._id} listing={l} />
        ))}
      </div>
    </div>
  );
}
