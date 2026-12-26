"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  Copy,
  CreditCard,
  Ellipsis,
  ReceiptText,
  RotateCcw,
  Search,
} from "lucide-react";

import { apiFetch } from "@/lib/api-client";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import { OrderThumb } from "@/components/orders/order-thumb";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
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
  listingTitleSnapshot?: string | null;
  listingImageSnapshot?: string | null;
  amount: number;
  currency?: string;
  method: string;
  status: string;
  paidAt?: string | null;
  createdAt: string;
}

const STATUSES = ["", "paid", "pending", "failed", "refunded"] as const;
type StatusFilter = (typeof STATUSES)[number];

const statusLabel: Record<string, string> = {
  "": "All",
  paid: "Paid",
  pending: "Pending",
  failed: "Failed",
  refunded: "Refunded",
};

const statusVariant = (s: string) =>
  s === "paid"
    ? "success"
    : s === "failed" || s === "refunded"
      ? "danger"
      : "warning";

function formatDateTime(iso?: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

function shortOrderId(id: string): string {
  return `#${id.slice(0, 8)}`;
}

export default function AdminTransactionsPage() {
  const { toast } = useToast();
  const [rows, setRows] = React.useState<PaymentRow[] | null>(null);
  const [status, setStatus] = React.useState<StatusFilter>("");
  const [searchInput, setSearchInput] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [error, setError] = React.useState("");
  const [copiedId, setCopiedId] = React.useState("");

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const qs = new URLSearchParams();
        if (status) qs.set("status", status);
        if (search.trim()) qs.set("search", search.trim());
        const suffix = qs.toString() ? `?${qs}` : "";
        const data = await apiFetch<PaymentRow[]>(`/admin/payments${suffix}`);
        if (!cancelled) {
          setError("");
          setRows(Array.isArray(data) ? data : []);
        }
      } catch (e) {
        if (!cancelled)
          setError(e instanceof Error ? e.message : "Could not load transactions.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [status, search]);

  const summary = React.useMemo(() => {
    const all = rows ?? [];
    const byStatus = (s: string) => all.filter((r) => r.status === s);
    return {
      total: all.length,
      paidTotal: byStatus("paid").reduce((sum, r) => sum + r.amount, 0),
      paidCount: byStatus("paid").length,
      pendingCount: byStatus("pending").length,
      failedCount: byStatus("failed").length,
      refundedTotal: byStatus("refunded").reduce((sum, r) => sum + r.amount, 0),
      refundedCount: byStatus("refunded").length,
    };
  }, [rows]);

  const countFor = (value: StatusFilter) =>
    value === ""
      ? summary.total
      : (rows ?? []).filter((r) => r.status === value).length;

  async function copyTransactionId(row: PaymentRow) {
    try {
      await navigator.clipboard.writeText(row.transactionId);
      setCopiedId(row._id);
      toast({ variant: "success", title: "Transaction ID copied" });
      window.setTimeout(() => setCopiedId(""), 1600);
    } catch {
      toast({
        variant: "error",
        title: "Copy failed",
        description: "Your browser blocked clipboard access.",
      });
    }
  }

  const stats = [
    {
      label: "Paid revenue",
      value: formatPrice(summary.paidTotal),
      sub: `${summary.paidCount} successful payment${summary.paidCount === 1 ? "" : "s"}`,
      Icon: ArrowUpRight,
      tone: "bg-success-soft text-success",
    },
    {
      label: "Pending",
      value: String(summary.pendingCount),
      sub: "awaiting payment",
      Icon: Ellipsis,
      tone: "bg-warning-soft text-warning",
    },
    {
      label: "Failed",
      value: String(summary.failedCount),
      sub: "declined or expired",
      Icon: ArrowDownRight,
      tone: "bg-danger-soft text-danger",
    },
    {
      label: "Refunded",
      value: formatPrice(summary.refundedTotal),
      sub: `${summary.refundedCount} refund${summary.refundedCount === 1 ? "" : "s"}`,
      Icon: RotateCcw,
      tone: "bg-info-soft text-info",
    },
  ];

  return (
    <div className="space-y-5">
      {/* Summary cards */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, sub, Icon, tone }) => (
          <Card key={label} className="gap-0 py-0">
            <CardContent className="flex items-center gap-3 p-4">
              <span
                className={cn(
                  "flex size-11 shrink-0 items-center justify-center rounded-xl",
                  tone,
                )}
              >
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  {label}
                </span>
                <span className="block truncate text-xl font-bold text-foreground">
                  {rows === null ? "—" : value}
                </span>
                <span className="block text-xs text-muted-foreground">{sub}</span>
              </span>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          className="flex flex-wrap gap-1.5"
          role="tablist"
          aria-label="Filter by payment status"
        >
          {STATUSES.map((value) => (
            <button
              key={value || "all"}
              type="button"
              role="tab"
              aria-selected={status === value}
              onClick={() => {
                setRows(null);
                setStatus(value);
              }}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                status === value
                  ? "border-primary bg-primary text-primary-foreground shadow-sm"
                  : "border-input bg-surface text-foreground hover:border-primary/50 hover:text-primary",
              )}
            >
              {statusLabel[value]}
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums",
                  status === value
                    ? "bg-primary-foreground/20 text-primary-foreground"
                    : "bg-surface-muted text-muted-foreground",
                )}
              >
                {rows === null ? "…" : countFor(value)}
              </span>
            </button>
          ))}
        </div>

        <form
          className="relative w-full max-w-xs"
          onSubmit={(e) => {
            e.preventDefault();
            setRows(null);
            setSearch(searchInput);
          }}
        >
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search transaction or order ID…"
            aria-label="Search transactions"
            className="pl-9"
          />
        </form>
      </div>

      {error ? (
        <p role="alert" className="rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-foreground">
          {error}
        </p>
      ) : null}

      {/* Table */}
      <div className="rounded-xl border border-border bg-surface shadow-sm">
        <Table className="min-w-[860px]">
          <TableHeader>
            <TableRow>
              <TableHead>Item</TableHead>
              <TableHead className="hidden md:table-cell">Buyer</TableHead>
              <TableHead className="hidden lg:table-cell">Seller</TableHead>
              <TableHead className="hidden xl:table-cell">Transaction</TableHead>
              <TableHead className="hidden sm:table-cell">Date</TableHead>
              <TableHead className="hidden sm:table-cell">Method</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows === null ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell colSpan={8}>
                    <div className="flex items-center gap-3">
                      <Skeleton className="size-11 shrink-0 rounded-lg" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-1/2" />
                        <Skeleton className="h-3 w-1/3" />
                      </div>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="py-14 text-center">
                  <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-surface-muted text-muted-foreground">
                    <ReceiptText className="size-6" aria-hidden="true" />
                  </span>
                  <p className="mt-3 font-semibold text-foreground">No transactions found</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {search || status
                      ? "Try a different search or status filter."
                      : "Payments will appear here once buyers check out."}
                  </p>
                  {search || status ? (
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-4"
                      onClick={() => {
                        setRows(null);
                        setStatus("");
                        setSearchInput("");
                        setSearch("");
                      }}
                    >
                      Clear filters
                    </Button>
                  ) : null}
                </TableCell>
              </TableRow>
            ) : (
              rows.map((p) => (
                <TableRow key={p._id}>
                  <TableCell className="whitespace-normal">
                    <span className="flex min-w-48 items-center gap-3">
                      <OrderThumb
                        src={p.listingImageSnapshot}
                        alt=""
                        className="size-11"
                      />
                      <span className="min-w-0">
                        <Link
                          href={`/dashboard/orders/${p.orderId}`}
                          className="line-clamp-2 font-medium text-foreground transition-colors hover:text-primary"
                        >
                          {p.listingTitleSnapshot ?? "Order"}
                        </Link>
                        <span className="mt-0.5 block text-xs text-muted-foreground">
                          <Link
                            href={`/dashboard/orders/${p.orderId}`}
                            className="font-mono underline-offset-2 hover:text-primary hover:underline"
                          >
                            {shortOrderId(p.orderId)}
                          </Link>
                          {" · "}
                          <span className="sm:hidden">
                            {formatDateTime(p.createdAt)}
                          </span>
                          <span className="hidden sm:inline">
                            {p.paidAt
                              ? `Paid ${formatDateTime(p.paidAt)}`
                              : formatDateTime(p.createdAt)}
                          </span>
                        </span>
                      </span>
                    </span>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {p.buyerName ?? "—"}
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    {p.sellerName ?? "—"}
                  </TableCell>
                  <TableCell className="hidden xl:table-cell">
                    <span className="inline-flex max-w-52 items-center gap-1">
                      <span className="truncate font-mono text-xs text-muted-foreground" title={p.transactionId}>
                        {p.transactionId}
                      </span>
                      <button
                        type="button"
                        onClick={() => void copyTransactionId(p)}
                        aria-label={`Copy transaction ID ${p.transactionId}`}
                        className="flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {copiedId === p._id ? (
                          <Check className="size-3.5 text-success" aria-hidden="true" />
                        ) : (
                          <Copy className="size-3.5" aria-hidden="true" />
                        )}
                      </button>
                    </span>
                  </TableCell>
                  <TableCell className="hidden whitespace-nowrap text-muted-foreground sm:table-cell">
                    {formatDateTime(p.createdAt)}
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                      <CreditCard className="size-4" aria-hidden="true" />
                      <span className="capitalize">{p.method}</span>
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-semibold whitespace-nowrap tabular-nums">
                    {formatPrice(p.amount, p.currency ?? "BDT")}
                  </TableCell>
                  <TableCell>
                    <Badge variant={statusVariant(p.status)}>{p.status}</Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {rows !== null && rows.length > 0 ? (
        <p className="text-sm text-muted-foreground">
          Showing {rows.length} transaction{rows.length === 1 ? "" : "s"}
          {status ? ` with status “${statusLabel[status]}”` : ""}
          {search.trim() ? ` matching “${search.trim()}”` : ""}.
        </p>
      ) : null}
    </div>
  );
}
