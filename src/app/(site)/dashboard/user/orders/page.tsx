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

export default function UserOrdersPage() {
  const [rows, setRows] = React.useState<OrderData[] | null>(null);
  const [error, setError] = React.useState("");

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
    try {
      await apiFetch(`/orders/${id}/${action}`, { method: "POST" });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Action failed.");
    }
  }

  return (
    <div className="space-y-4">
      {error ? (
        <p role="alert" className="rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-foreground">
          {error}
        </p>
      ) : null}

      <div className="rounded-xl border border-border bg-surface shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Item</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead className="hidden sm:table-cell">Payment</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden md:table-cell">Placed</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows === null ? (
              Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell colSpan={6}><Skeleton className="h-5 w-full" /></TableCell>
                </TableRow>
              ))
            ) : rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                  No orders yet — find something in{" "}
                  <Link href="/browse" className="font-semibold text-primary underline underline-offset-4">
                    browse listings
                  </Link>
                  .
                </TableCell>
              </TableRow>
            ) : (
              rows.map((o) => (
                <TableRow key={o._id}>
                  <TableCell className="max-w-56 font-medium whitespace-normal">
                    {o.listingTitleSnapshot}
                  </TableCell>
                  <TableCell>{formatPrice(o.amount, o.currency ?? "BDT")}</TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <Badge variant={paymentStatusVariant(o.paymentStatus)}>{o.paymentStatus}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={orderStatusVariant(o.status)}>{o.status}</Badge>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {o.createdAt ? new Date(o.createdAt).toLocaleDateString() : "—"}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap justify-end gap-1.5">
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/dashboard/user/orders/${o._id}`}>View</Link>
                      </Button>
                      {o.status === "shipped" ? (
                        <Button size="sm" onClick={() => void act(o._id, "deliver")}>
                          Mark delivered
                        </Button>
                      ) : null}
                      {o.status === "pending" ? (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => void act(o._id, "cancel")}
                        >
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
