"use client";

import * as React from "react";
import Link from "next/link";
import { Search } from "lucide-react";

import { apiFetch } from "@/lib/api-client";
import { formatPrice } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/components/ui/toast";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  orderStatusVariant,
  paymentStatusVariant,
  type OrderData,
} from "@/components/orders/order-meta";
import { OrderThumb } from "@/components/orders/order-thumb";

export default function AdminOrdersPage() {
  const { toast } = useToast();
  const [rows, setRows] = React.useState<OrderData[] | null>(null);
  const [status, setStatus] = React.useState("");
  const [paymentStatus, setPaymentStatus] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [from, setFrom] = React.useState("");
  const [to, setTo] = React.useState("");
  const [reloadKey, setReloadKey] = React.useState(0);
  const [refundingId, setRefundingId] = React.useState("");
  const [refundTarget, setRefundTarget] = React.useState<OrderData | null>(
    null,
  );
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const qs = new URLSearchParams({});
        if (status) qs.set("status", status);
        if (paymentStatus) qs.set("paymentStatus", paymentStatus);
        if (search.trim()) qs.set("search", search.trim());
        if (from) qs.set("from", from);
        if (to) qs.set("to", to);
        const data = await apiFetch<OrderData[]>(`/admin/orders?${qs}`);
        if (!cancelled) {
          setError("");
          setRows(Array.isArray(data) ? data : []);
        }
      } catch (e) {
        if (!cancelled)
          setError(e instanceof Error ? e.message : "Could not load orders.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [status, paymentStatus, search, from, to, reloadKey]);

  async function refund(order: OrderData) {
    setRefundingId(order._id);
    try {
      await apiFetch(`/admin/orders/${order._id}/refund`, { method: "POST" });
      toast({
        variant: "success",
        title: "Refund recorded",
        description: `Order for “${order.listingTitleSnapshot}” was refunded.`,
      });
      setRows(null);
      setReloadKey((k) => k + 1);
      setRefundTarget(null);
    } catch (e) {
      toast({
        variant: "error",
        title: "Refund failed",
        description: e instanceof Error ? e.message : "Could not refund this order.",
      });
    } finally {
      setRefundingId("");
    }
  }

  const selectClass =
    "h-10 rounded-lg border border-input bg-surface px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <form
          className="flex items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            setRows(null);
            setReloadKey((k) => k + 1);
          }}
        >
          <div className="space-y-1">
            <label htmlFor="admin-order-search" className="text-sm font-medium">
              Search
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="admin-order-search"
                placeholder="Item, buyer, seller or order id"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-64 pl-9"
              />
            </div>
          </div>
          <Button type="submit" variant="outline">
            Search
          </Button>
        </form>

        <div className="space-y-1">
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
        </div>

        <div className="space-y-1">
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
            <option value="failed">Failed</option>
            <option value="paid">Paid</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>

        <div className="space-y-1">
          <label htmlFor="admin-order-from" className="text-sm font-medium">
            From
          </label>
          <Input
            id="admin-order-from"
            type="date"
            value={from}
            onChange={(e) => {
              setRows(null);
              setFrom(e.target.value);
            }}
            className="w-40"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="admin-order-to" className="text-sm font-medium">
            To
          </label>
          <Input
            id="admin-order-to"
            type="date"
            value={to}
            onChange={(e) => {
              setRows(null);
              setTo(e.target.value);
            }}
            className="w-40"
          />
        </div>
      </div>

      {error ? (
        <p role="alert" className="rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-foreground">
          {error}
        </p>
      ) : null}

      <div className="rounded-xl border border-border bg-surface shadow-sm">
        <Table className="min-w-[760px]">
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
                  <TableCell className="whitespace-normal">
                    <span className="flex min-w-44 items-center gap-3">
                      <OrderThumb src={o.listingImageSnapshot} alt="" className="size-11" />
                      <span className="line-clamp-2 font-medium">{o.listingTitleSnapshot}</span>
                    </span>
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
                    <div className="flex justify-end gap-2">
                      {o.paymentStatus === "paid" ? (
                        <Button
                          size="sm"
                          variant="outline"
                          loading={refundingId === o._id}
                          onClick={() => setRefundTarget(o)}
                        >
                          Refund
                        </Button>
                      ) : null}
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/dashboard/orders/${o._id}`}>View</Link>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <ConfirmDialog
        open={refundTarget !== null}
        onOpenChange={(open) => {
          if (!open) setRefundTarget(null);
        }}
        title="Refund this order?"
        description={
          refundTarget ? (
            <>
              “{refundTarget.listingTitleSnapshot}” —{" "}
              {formatPrice(refundTarget.amount, refundTarget.currency ?? "BDT")}{" "}
              will be refunded to the buyer and the item will go back on sale.
              This cannot be undone.
            </>
          ) : null
        }
        confirmLabel="Yes, refund"
        loading={Boolean(refundTarget) && refundingId === refundTarget?._id}
        onConfirm={() => {
          if (refundTarget) void refund(refundTarget);
        }}
      />
    </div>
  );
}
