"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Package } from "lucide-react";

import { apiFetch } from "@/lib/api-client";
import { formatPrice } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  orderStatusVariant,
  paymentStatusVariant,
  type OrderData,
} from "@/components/orders/order-meta";

function formatPlaced(iso?: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function UserOrdersPage() {
  const [rows, setRows] = React.useState<OrderData[] | null>(null);
  const [error, setError] = React.useState("");
  const [busyId, setBusyId] = React.useState("");

  const load = React.useCallback(async () => {
    try {
      const data = await apiFetch<OrderData[]>("/orders/me");
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load your orders.");
    }
  }, []);

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await apiFetch<OrderData[]>("/orders/me");
        if (!cancelled) setRows(Array.isArray(data) ? data : []);
      } catch (e) {
        if (!cancelled)
          setError(e instanceof Error ? e.message : "Could not load your orders.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function act(id: string, action: "deliver" | "cancel") {
    setError("");
    setBusyId(id);
    try {
      await apiFetch(`/orders/${id}/${action}`, { method: "POST" });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Action failed.");
    } finally {
      setBusyId("");
    }
  }

  async function payNow(order: OrderData) {
    setError("");
    setBusyId(order._id);
    try {
      const payment = await apiFetch<{ redirectUrl: string }>("/payments/checkout", {
        method: "POST",
        body: JSON.stringify({ orderId: order._id }),
      });
      window.location.assign(payment.redirectUrl);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not start the payment.");
      setBusyId("");
    }
  }

  if (error && rows === null) {
    return (
      <p role="alert" className="rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-foreground">
        {error}
      </p>
    );
  }

  if (rows === null) {
    return (
      <div className="space-y-3" aria-busy="true">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 rounded-xl border border-border bg-surface p-4 shadow-sm">
            <Skeleton className="size-16 shrink-0 rounded-lg sm:size-20" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-1/3" />
            </div>
            <Skeleton className="hidden h-9 w-24 shrink-0 sm:block" />
          </div>
        ))}
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-input bg-surface px-6 py-14 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-surface-muted text-muted-foreground">
          <Package className="size-6" aria-hidden="true" />
        </span>
        <h2 className="font-semibold">No orders yet</h2>
        <p className="max-w-sm text-sm text-muted-foreground">
          When you buy a listing, your orders will appear here with photos and
          payment status.
        </p>
        <Button asChild className="mt-1">
          <Link href="/browse">
            Browse listings
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {error ? (
        <p role="alert" className="rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-foreground">
          {error}
        </p>
      ) : null}

      <ul className="space-y-3">
        {rows.map((o) => (
          <li
            key={o._id}
            className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-4 shadow-sm transition-shadow hover:shadow-md sm:flex-row sm:items-center"
          >
            <Link
              href={`/dashboard/user/orders/${o._id}`}
              className="relative size-20 shrink-0 overflow-hidden rounded-lg border border-border bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:size-24"
              aria-label={`View order for ${o.listingTitleSnapshot}`}
            >
              {o.listingImageSnapshot ? (
                <Image
                  src={o.listingImageSnapshot}
                  alt={o.listingTitleSnapshot}
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              ) : (
                <span className="flex size-full items-center justify-center text-muted-foreground">
                  <Package className="size-7" aria-hidden="true" />
                </span>
              )}
            </Link>

            <div className="min-w-0 flex-1 space-y-1.5">
              <Link
                href={`/dashboard/user/orders/${o._id}`}
                className="line-clamp-2 font-semibold text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {o.listingTitleSnapshot}
              </Link>
              <p className="text-sm text-muted-foreground">
                Placed {formatPlaced(o.createdAt)}
                {o.sellerName ? <> · Sold by {o.sellerName}</> : null}
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <Badge variant={orderStatusVariant(o.status)}>{o.status}</Badge>
                <Badge variant={paymentStatusVariant(o.paymentStatus)}>
                  Payment: {o.paymentStatus}
                </Badge>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end sm:justify-center">
              <p className="text-lg font-bold whitespace-nowrap text-primary">
                {formatPrice(o.amount, o.currency ?? "BDT")}
              </p>
              <div className="flex flex-wrap justify-end gap-1.5">
                {o.status === "pending" && o.paymentStatus !== "paid" ? (
                  <Button
                    size="sm"
                    loading={busyId === o._id}
                    onClick={() => void payNow(o)}
                  >
                    Pay now
                  </Button>
                ) : null}
                {o.status === "shipped" ? (
                  <Button
                    size="sm"
                    loading={busyId === o._id}
                    onClick={() => void act(o._id, "deliver")}
                  >
                    Mark delivered
                  </Button>
                ) : null}
                <Button asChild size="sm" variant="outline">
                  <Link href={`/dashboard/user/orders/${o._id}`}>View</Link>
                </Button>
                {o.status === "pending" ? (
                  <Button
                    size="sm"
                    variant="ghost"
                    loading={busyId === o._id}
                    onClick={() => void act(o._id, "cancel")}
                  >
                    Cancel
                  </Button>
                ) : null}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
