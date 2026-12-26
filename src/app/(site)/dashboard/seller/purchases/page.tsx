"use client";

import * as React from "react";
import Link from "next/link";

import { apiFetch } from "@/lib/api-client";
import { formatPrice } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  orderStatusVariant,
  paymentStatusVariant,
  type OrderData,
} from "@/components/orders/order-meta";
import { OrderThumb } from "@/components/orders/order-thumb";

/** Sellers buy too: same features as the buyer's My Orders page. */
export default function SellerPurchasesPage() {
  const [rows, setRows] = React.useState<OrderData[] | null>(null);
  const [error, setError] = React.useState("");
  const [notice, setNotice] = React.useState("");

  const load = React.useCallback(async () => {
    try {
      const data = await apiFetch<OrderData[]>("/orders/me");
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load your purchases.");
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
          setError(e instanceof Error ? e.message : "Could not load your purchases.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function act(id: string, action: "deliver" | "cancel") {
    setNotice("");
    try {
      await apiFetch(`/orders/${id}/${action}`, { method: "POST" });
      await load();
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Action failed.");
    }
  }

  async function payNow(id: string) {
    setNotice("");
    try {
      const payment = await apiFetch<{ redirectUrl: string }>("/payments/checkout", {
        method: "POST",
        body: JSON.stringify({ orderId: id }),
      });
      window.location.assign(payment.redirectUrl);
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Could not start the payment.");
    }
  }

  return (
    <div className="space-y-4">
      {error || notice ? (
        <p
          role="alert"
          className={
            error
              ? "rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-foreground"
              : "rounded-lg border border-info/30 bg-info-soft px-4 py-3 text-sm text-foreground"
          }
        >
          {error || notice}
        </p>
      ) : null}

      <div className="rounded-xl border border-border bg-surface shadow-sm">
        <Table className="min-w-[560px]">
          <TableHeader>
            <TableRow>
              <TableHead>Item</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead className="hidden sm:table-cell">Payment</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows === null ? (
              Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell colSpan={5}><Skeleton className="h-5 w-full" /></TableCell>
                </TableRow>
              ))
            ) : rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                  Nothing bought yet — <Link href="/browse" className="font-semibold text-primary underline underline-offset-4">browse listings</Link>.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((o) => (
                <TableRow key={o._id}>
                  <TableCell className="whitespace-normal">
                    <span className="flex min-w-44 items-center gap-3">
                      <OrderThumb src={o.listingImageSnapshot} alt="" className="size-11" />
                      <span className="line-clamp-2 font-medium">{o.listingTitleSnapshot}</span>
                    </span>
                  </TableCell>
                  <TableCell>{formatPrice(o.amount, o.currency ?? "BDT")}</TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <Badge variant={paymentStatusVariant(o.paymentStatus)}>{o.paymentStatus}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={orderStatusVariant(o.status)}>{o.status}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap justify-end gap-1.5">
                      {o.status === "pending" && o.paymentStatus !== "paid" ? (
                        <Button size="sm" onClick={() => void payNow(o._id)}>
                          Pay now
                        </Button>
                      ) : null}
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/dashboard/orders/${o._id}`}>View</Link>
                      </Button>
                      {o.status === "shipped" ? (
                        <Button size="sm" onClick={() => void act(o._id, "deliver")}>
                          Mark delivered
                        </Button>
                      ) : null}
                      {o.status === "pending" ? (
                        <Button size="sm" variant="ghost" onClick={() => void act(o._id, "cancel")}>
                          Cancel
                        </Button>
                      ) : null}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
