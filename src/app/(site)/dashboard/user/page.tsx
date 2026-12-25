"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, CreditCard, Heart, Package, Star } from "lucide-react";

import { apiFetch } from "@/lib/api-client";
import { formatPrice } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { orderStatusVariant, type OrderData } from "@/components/orders/order-meta";

interface OverviewData {
  totalOrders: number;
  totalSpent: number;
  wishlistCount: number;
  recentOrders: OrderData[];
  recentReviews: { _id: string; listingTitle?: string | null; rating: number; comment: string; createdAt: string }[];
}

export default function UserOverviewPage() {
  const [data, setData] = React.useState<OverviewData | null>(null);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [orders, reviews, profile] = await Promise.all([
          apiFetch<OrderData[]>("/orders/me"),
          apiFetch<{ _id: string; listingTitle?: string | null; rating: number; comment: string; createdAt: string }[]>("/reviews/me"),
          apiFetch<{ wishlist?: string[] }>("/users/me"),
        ]);
        if (cancelled) return;
        const totalSpent = (orders ?? [])
          .filter((o) => o.paymentStatus === "paid" && o.status !== "cancelled")
          .reduce((sum, o) => sum + o.amount, 0);
        setData({
          totalOrders: orders?.length ?? 0,
          totalSpent,
          wishlistCount: profile?.wishlist?.length ?? 0,
          recentOrders: (orders ?? []).slice(0, 5),
          recentReviews: (reviews ?? []).slice(0, 5),
        });
      } catch (e) {
        if (!cancelled)
          setError(e instanceof Error ? e.message : "Could not load your overview.");
      }
    })();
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
  if (!data) {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  const stats = [
    { label: "Total Orders", value: String(data.totalOrders), Icon: Package },
    { label: "Total Spent", value: formatPrice(data.totalSpent), Icon: CreditCard },
    { label: "Wishlist", value: String(data.wishlistCount), Icon: Heart },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map(({ label, value, Icon }) => (
          <Card key={label} className="gap-0 py-0">
            <CardContent className="space-y-2 p-4">
              <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Icon className="size-4 text-primary" aria-hidden="true" />
                {label}
              </p>
              <p className="text-2xl font-bold text-foreground">{value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="gap-0 py-0">
          <CardHeader className="pt-5">
            <CardTitle>Recent orders</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 pb-5">
            {data.recentOrders.length === 0 ? (
              <p className="text-sm text-muted-foreground">No orders yet.</p>
            ) : (
              data.recentOrders.map((o) => (
                <Link
                  key={o._id}
                  href={`/dashboard/user/orders/${o._id}`}
                  className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2 transition-colors hover:bg-surface-muted"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{o.listingTitleSnapshot}</span>
                    <span className="block text-xs text-muted-foreground">
                      {formatPrice(o.amount, o.currency ?? "BDT")} · {o.paymentStatus}
                    </span>
                  </span>
                  <Badge variant={orderStatusVariant(o.status)}>{o.status}</Badge>
                </Link>
              ))
            )}
            <Button asChild variant="outline" size="sm" className="mt-2">
              <Link href="/dashboard/user/orders">
                All orders
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="gap-0 py-0">
          <CardHeader className="pt-5">
            <CardTitle>Recent reviews</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 pb-5">
            {data.recentReviews.length === 0 ? (
              <p className="text-sm text-muted-foreground">No reviews yet.</p>
            ) : (
              data.recentReviews.map((r) => (
                <div key={r._id} className="flex items-start justify-between gap-2 rounded-lg border border-border px-3 py-2">
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{r.listingTitle ?? "Review"}</span>
                    <span className="block truncate text-xs text-muted-foreground">{r.comment}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-warning">
                    <Star className="size-4 fill-current" aria-hidden="true" />
                    {r.rating}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
