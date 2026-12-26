"use client";

import * as React from "react";
import Link from "next/link";
import { Clock3 } from "lucide-react";

import { apiFetch } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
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

export default function SellerSalesPage() {
  const { data: session } = authClient.useSession();
  const rawUser = session?.user;
  const user = rawUser as
    | (typeof rawUser & { sellerStatus?: string })
    | undefined;
  const approved = user?.sellerStatus === "approved";

  const [rows, setRows] = React.useState<OrderData[] | null>(null);
  const [error, setError] = React.useState("");
  const [notice, setNotice] = React.useState("");
  const [shipTarget, setShipTarget] = React.useState<OrderData | null>(null);
  const [shipping, setShipping] = React.useState(false);

  const load = React.useCallback(async () => {
    try {
      const data = await apiFetch<OrderData[]>("/orders/sales/me");
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load your sales.");
    }
  }, []);

  React.useEffect(() => {
    if (!approved) return;
    let cancelled = false;
    (async () => {
      try {
        const data = await apiFetch<OrderData[]>("/orders/sales/me");
        if (!cancelled) setRows(Array.isArray(data) ? data : []);
      } catch (e) {
        if (!cancelled)
          setError(e instanceof Error ? e.message : "Could not load your sales.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [approved]);

  async function ship(id: string) {
    setNotice("");
    setShipping(true);
    try {
      await apiFetch(`/orders/${id}/ship`, { method: "POST" });
      setShipTarget(null);
      await load();
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Could not ship this order.");
    } finally {
      setShipping(false);
    }
  }

  if (!approved) {
    return (
      <p className="flex max-w-md items-start gap-2 rounded-lg border border-warning/30 bg-warning-soft px-4 py-3 text-sm text-foreground">
        <Clock3 className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
        Sales appear here once your seller account is approved.
      </p>
    );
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
        <Table className="min-w-[680px]">
          <TableHeader>
            <TableRow>
              <TableHead>Item</TableHead>
              <TableHead className="hidden sm:table-cell">Buyer</TableHead>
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
                  <TableCell colSpan={6}><Skeleton className="h-5 w-full" /></TableCell>
                </TableRow>
              ))
            ) : rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                  No sales yet.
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
                  <TableCell>{formatPrice(o.amount, o.currency ?? "BDT")}</TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <Badge variant={paymentStatusVariant(o.paymentStatus)}>{o.paymentStatus}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={orderStatusVariant(o.status)}>{o.status}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1.5">
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/dashboard/orders/${o._id}`}>View</Link>
                      </Button>
                      {o.status === "confirmed" ? (
                        <Button size="sm" onClick={() => setShipTarget(o)}>
                          Mark shipped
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

      <ConfirmDialog
        open={shipTarget !== null}
        onOpenChange={(open) => {
          if (!open) setShipTarget(null);
        }}
        tone="primary"
        title="Mark this order as shipped?"
        description={
          shipTarget ? (
            <>
              “{shipTarget.listingTitleSnapshot}” will be marked shipped and
              the buyer will be able to confirm delivery. Make sure the parcel
              is handed over before confirming.
            </>
          ) : null
        }
        confirmLabel="Yes, mark shipped"
        loading={shipping}
        onConfirm={() => {
          if (shipTarget) void ship(shipTarget._id);
        }}
      />
    </div>
  );
}
