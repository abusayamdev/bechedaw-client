"use client";

import * as React from "react";

import { apiFetch } from "@/lib/api-client";
import { formatPrice } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface PaymentRow {
  _id: string;
  orderId: string;
  transactionId: string;
  buyerName?: string | null;
  sellerName?: string | null;
  amount: number;
  currency?: string;
  method: string;
  status: string;
  paidAt?: string | null;
  createdAt: string;
}

const statusVariant = (s: string) =>
  s === "paid" ? "success" : s === "failed" || s === "refunded" ? "danger" : "warning";

export default function AdminTransactionsPage() {
  const [rows, setRows] = React.useState<PaymentRow[] | null>(null);
  const [status, setStatus] = React.useState("");
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const qs = status ? `?status=${status}` : "";
        const data = await apiFetch<PaymentRow[]>(`/admin/payments${qs}`);
        if (!cancelled) setRows(Array.isArray(data) ? data : []);
      } catch (e) {
        if (!cancelled)
          setError(e instanceof Error ? e.message : "Could not load transactions.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [status]);

  const paidTotal = (rows ?? [])
    .filter((r) => r.status === "paid")
    .reduce((sum, r) => sum + r.amount, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="txn-status" className="text-sm font-medium">
            Status
          </label>
          <select
            id="txn-status"
            value={status}
            onChange={(e) => {
              setRows(null);
              setStatus(e.target.value);
            }}
            className="h-10 rounded-lg border border-input bg-surface px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>
        <p className="text-sm text-muted-foreground">
          Paid total: <strong className="text-foreground">{formatPrice(paidTotal)}</strong>
        </p>
      </div>

      {error ? (
        <p role="alert" className="rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-foreground">
          {error}
        </p>
      ) : null}

      <div className="rounded-xl border border-border bg-surface shadow-sm">
        <Table className="min-w-[720px]">
          <TableHeader>
            <TableRow>
              <TableHead>Transaction</TableHead>
              <TableHead className="hidden sm:table-cell">Order</TableHead>
              <TableHead className="hidden md:table-cell">Buyer</TableHead>
              <TableHead className="hidden md:table-cell">Seller</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead className="hidden sm:table-cell">Method</TableHead>
              <TableHead>Status</TableHead>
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
                  No transactions yet.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((p) => (
                <TableRow key={p._id}>
                  <TableCell className="max-w-40 truncate font-mono text-xs">
                    {p.transactionId}
                  </TableCell>
                  <TableCell className="hidden truncate sm:table-cell">{p.orderId}</TableCell>
                  <TableCell className="hidden md:table-cell">{p.buyerName ?? "—"}</TableCell>
                  <TableCell className="hidden md:table-cell">{p.sellerName ?? "—"}</TableCell>
                  <TableCell>{formatPrice(p.amount, p.currency ?? "BDT")}</TableCell>
                  <TableCell className="hidden sm:table-cell">{p.method}</TableCell>
                  <TableCell>
                    <Badge variant={statusVariant(p.status)}>{p.status}</Badge>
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
