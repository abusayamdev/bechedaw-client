"use client";

import * as React from "react";

import { apiFetchWithMeta } from "@/lib/api-client";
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

interface SellerUser {
  _id: string;
  name?: string;
  email?: string;
  sellerStatus?: string;
  businessName?: string;
  isBanned?: boolean;
  createdAt?: string;
}

const statusVariant = (s?: string) =>
  s === "approved" ? "success" : s === "pending" ? "warning" : "danger";

export default function AdminSellersPage() {
  const [rows, setRows] = React.useState<SellerUser[]>([]);
  const [status, setStatus] = React.useState("");
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    let cancelled = false;
    const qs = new URLSearchParams({ page: "1", limit: "20" });
    if (status) qs.set("sellerStatus", status);
    apiFetchWithMeta<SellerUser[]>(`/admin/sellers?${qs}`)
      .then(({ data }) => {
        if (!cancelled) setRows(Array.isArray(data) ? data : []);
      })
      .catch((e: unknown) => {
        if (!cancelled)
          setError(e instanceof Error ? e.message : "Could not load sellers.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [status]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="seller-status-filter" className="text-sm font-medium">
          Status
        </label>
        <select
          id="seller-status-filter"
          value={status}
          onChange={(e) => {
            setLoading(true);
            setError("");
            setStatus(e.target.value);
          }}
          className="h-10 rounded-lg border border-input bg-surface px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">All sellers</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
        <p className="text-xs text-muted-foreground">
          Application review (documents) arrives with seller applications.
        </p>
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
              <TableHead>Seller</TableHead>
              <TableHead className="hidden sm:table-cell">Business</TableHead>
              <TableHead className="hidden md:table-cell">Email</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden md:table-cell">Joined</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell colSpan={5}>
                    <Skeleton className="h-5 w-full" />
                  </TableCell>
                </TableRow>
              ))
            ) : rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                  No sellers found.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((u) => (
                <TableRow key={u._id}>
                  <TableCell className="font-medium">{u.name ?? "—"}</TableCell>
                  <TableCell className="hidden sm:table-cell">{u.businessName ?? "—"}</TableCell>
                  <TableCell className="hidden md:table-cell">{u.email ?? "—"}</TableCell>
                  <TableCell>
                    {u.isBanned ? (
                      <Badge variant="danger">Banned</Badge>
                    ) : (
                      <Badge variant={statusVariant(u.sellerStatus)}>
                        {u.sellerStatus ?? "pending"}
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}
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
