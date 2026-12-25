"use client";

import * as React from "react";
import { Heart } from "lucide-react";

import { apiFetch } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import { ListingCard, ListingCardSkeleton, type ListingCardData } from "@/components/cards/listing-card";

export default function WishlistPage() {
  const [rows, setRows] = React.useState<ListingCardData[] | null>(null);
  const [error, setError] = React.useState("");
  const { data: session } = authClient.useSession();

  const load = React.useCallback(async () => {
    try {
      const me = await apiFetch<{ wishlist?: string[] }>("/users/me");
      const ids = me?.wishlist ?? [];
      if (ids.length === 0) {
        setRows([]);
        return;
      }
      const qs = new URLSearchParams({ page: "1", limit: "50" });
      ids.forEach((id) => qs.append("ids", id));
      const data = await apiFetch<ListingCardData[]>(`/listings/wishlist?${qs}`);
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load your wishlist.");
    }
  }, []);

  React.useEffect(() => {
    if (session?.session) {
      let cancelled = false;
      (async () => {
        try {
          const me = await apiFetch<{ wishlist?: string[] }>("/users/me");
          const ids = me?.wishlist ?? [];
          if (cancelled) return;
          if (ids.length === 0) {
            setRows([]);
            return;
          }
          const qs = new URLSearchParams({ page: "1", limit: "50" });
          ids.forEach((id) => qs.append("ids", id));
          const data = await apiFetch<ListingCardData[]>(`/listings/wishlist?${qs}`);
          if (!cancelled) setRows(Array.isArray(data) ? data : []);
        } catch (e) {
          if (!cancelled)
            setError(e instanceof Error ? e.message : "Could not load your wishlist.");
        }
      })();
      return () => {
        cancelled = true;
      };
    }
  }, [session?.session]);

  async function remove(id: string) {
    setError("");
    try {
      await apiFetch(`/users/me/wishlist/${id}`, { method: "DELETE" });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not remove this item.");
    }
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
          Save listings you like from the browse page and they will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        {rows.length} saved listing{rows.length === 1 ? "" : "s"} — removing works instantly.
      </p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((l) => (
          <div key={l._id} className="relative">
            <ListingCard listing={l} />
            <button
              type="button"
              onClick={() => void remove(l._id)}
              className="absolute top-2 right-2 z-10 flex size-8 items-center justify-center rounded-full border border-border bg-white text-danger shadow-sm transition-colors hover:bg-danger-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={`Remove ${l.title} from wishlist`}
            >
              <Heart className="size-4 fill-current" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
