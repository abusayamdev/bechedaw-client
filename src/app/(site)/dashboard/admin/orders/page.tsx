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

export default function AdminOrdersPage() {
  const [rows, setRows] = React.useState<OrderData[] | null>(null);
  const [status, setStatus] = React.useState("");
  const [paymentStatus, setPaymentStatus] = React.useState("");
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const qs = new URLSearchParams({});
        if (status) qs.set("status", status);
        if (paymentStatus) qs.set("paymentStatus", paymentStatus);
        const data = await apiFetch<OrderData[]>(`/admin/orders?${qs}`);
        if (!cancelled) setRows(Array.isArray(data) ? data : []);
      } catch (e) {
        if (!cancelled)
          setError(e instanceof Error ? e.message : "Could not load orders.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [status, paymentStatus]);

  const selectClass =
    "h-10 rounded-lg border border-input bg-surface px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="admin-order-status" className="text-sm font-medium">
          Status
        </label>
        <select
          id="admin-order-status"
          value={status}
          onChange={(e) => {
            setRows(null);
            setStatus(e.target.value);
          }}
          className={selectClass}
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
          <option value="refunded">Refunded</option>
        </select>
        <label htmlFor="admin-order-payment" className="text-sm font-medium">
          Payment
        </label>
        <select
          id="admin-order-payment"
          value={paymentStatus}
          onChange={(e) => {
            setRows(null);
            setPaymentStatus(e.target.value);
          }}
          className={selectClass}
        >
          <option value="">All payments</option>
          <option value="unpaid">Unpaid</option>
          <option value="paid">Paid</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </select>
      </div>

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
              <TableHead className="hidden sm:table-cell">Buyer</TableHead>
              <TableHead className="hidden md:table-cell">Seller</TableHead>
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
                  <TableCell colSpan={7}><Skeleton className="h-5 w-full" /></TableCell>
                </TableRow>
              ))
            ) : rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                  No orders match these filters.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((o) => (
                <TableRow key={o._id}>
                  <TableCell className="max-w-48 font-medium whitespace-normal">
                    {o.listingTitleSnapshot}
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">{o.buyerName ?? "—"}</TableCell>
                  <TableCell className="hidden md:table-cell">{o.sellerName ?? "—"}</TableCell>
                  <TableCell>{formatPrice(o.amount, o.currency ?? "BDT")}</TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <Badge variant={paymentStatusVariant(o.paymentStatus)}>{o.paymentStatus}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={orderStatusVariant(o.status)}>{o.status}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end">
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/dashboard/user/orders/${o._id}`}>View</Link>
                      </Button>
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
