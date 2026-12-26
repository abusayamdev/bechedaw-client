"use client";

import * as React from "react";

import { apiFetch } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import { useToast } from "@/components/ui/toast";

interface WishlistContextValue {
  /** True once the signed-in user's saved ids have been loaded. */
  ready: boolean;
  ids: Set<string>;
  isSaved: (listingId: string) => boolean;
  toggle: (listingId: string) => Promise<void>;
}

const EMPTY_IDS = new Set<string>();
const WishlistContext = React.createContext<WishlistContextValue | null>(null);

export function useWishlist(): WishlistContextValue {
  const ctx = React.useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used inside <WishlistProvider>");
  return ctx;
}

/**
 * Account-backed wishlist state shared by listing cards, the listing
 * detail page and the wishlist dashboard. Updates are optimistic and
 * reverted if the API call fails.
 */
export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { data } = authClient.useSession();
  const { toast } = useToast();
  const userId = data?.user?.id ?? null;
  const [store, setStore] = React.useState<{ userId: string; ids: Set<string> } | null>(null);
  const inflight = React.useRef(new Set<string>());

  React.useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    apiFetch<{ wishlist?: string[] }>("/users/me")
      .then((me) => {
        if (!cancelled) {
          setStore({ userId, ids: new Set((me?.wishlist ?? []).map(String)) });
        }
      })
      .catch(() => {
        // Ignore: an empty set still lets the heart button save on click.
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const ready = Boolean(userId && store?.userId === userId);
  const ids = ready ? store!.ids : EMPTY_IDS;

  const isSaved = React.useCallback((listingId: string) => ids.has(listingId), [ids]);

  const toggle = React.useCallback(
    async (listingId: string) => {
      if (!userId) {
        toast({
          variant: "info",
          title: "Sign in to save listings",
          description: "Log in or create an account to keep a wishlist.",
        });
        return;
      }
      if (inflight.current.has(listingId)) return;
      inflight.current.add(listingId);

      const currentlySaved = store?.userId === userId && store.ids.has(listingId);
      const update = (saved: boolean) => {
        setStore((prev) => {
          const next = new Set(prev?.userId === userId ? prev.ids : []);
          if (saved) next.add(listingId);
          else next.delete(listingId);
          return { userId, ids: next };
        });
      };

      update(!currentlySaved);
      try {
        await apiFetch(`/users/me/wishlist/${listingId}`, {
          method: currentlySaved ? "DELETE" : "POST",
        });
        toast({
          variant: "success",
          title: currentlySaved ? "Removed from wishlist" : "Saved to wishlist",
          description: currentlySaved
            ? undefined
            : "Find it later under Dashboard → Wishlist.",
        });
      } catch (e) {
        update(currentlySaved);
        toast({
          variant: "error",
          title: "Wishlist not updated",
          description: e instanceof Error ? e.message : "Please try again.",
        });
      } finally {
        inflight.current.delete(listingId);
      }
    },
    [store, toast, userId],
  );

  const value = React.useMemo<WishlistContextValue>(
    () => ({ ready, ids, isSaved, toggle }),
    [ready, ids, isSaved, toggle],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}
