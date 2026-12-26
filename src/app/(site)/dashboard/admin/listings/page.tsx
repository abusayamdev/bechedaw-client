"use client";

import * as React from "react";
import Image from "next/image";

import { apiFetch, apiFetchWithMeta } from "@/lib/api-client";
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

interface AdminListing {
  _id: string;
  title: string;
  images?: string[];
  price: number;
  currency?: string;
  status: string;
  categoryName?: string;
  sellerName?: string;
  isFeatured?: boolean;
  views?: number;
  rejectionReason?: string | null;
  createdAt?: string;
}

const statusVariant = (s: string) =>
  s === "approved"
    ? "success"
    : s === "pending"
      ? "warning"
      : s === "sold"
        ? "info"
        : "danger";

export default function AdminListingsPage() {
  const [rows, setRows] = React.useState<AdminListing[]>([]);
  const [status, setStatus] = React.useState("");
  const [loading, setLoading] = React.useState(true);
  const [notice, setNotice] = React.useState("");
  const [noticeKind, setNoticeKind] = React.useState<"info" | "error">("info");

  const load = React.useCallback(async () => {
    try {
      const qs = new URLSearchParams({ page: "1", limit: "20" });
      if (status) qs.set("status", status);
      const { data } = await apiFetchWithMeta<AdminListing[]>(`/admin/listings?${qs}`);
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      setNoticeKind("error");
      setNotice(e instanceof Error ? e.message : "Could not load listings.");
    } finally {
      setLoading(false);
    }
  }, [status]);

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const qs = new URLSearchParams({ page: "1", limit: "20" });
        if (status) qs.set("status", status);
        const { data } = await apiFetchWithMeta<AdminListing[]>(`/admin/listings?${qs}`);
        if (!cancelled) setRows(Array.isArray(data) ? data : []);
      } catch (e) {
        if (!cancelled) {
          setNoticeKind("error");
          setNotice(e instanceof Error ? e.message : "Could not load listings.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [status]);

  async function act(id: string, action: string, body?: Record<string, unknown>) {
    setNotice("");
    try {
      await apiFetch(`/admin/listings/${id}/${action}`, {
        method: "POST",
        body: body ? JSON.stringify(body) : undefined,
      });
      setNoticeKind("info");
      setNotice(`Listing ${action}d successfully.`);
      setLoading(true);
      await load();
    } catch (e) {
      setNoticeKind("error");
      setNotice(e instanceof Error ? e.message : "Action failed.");
    }
  }

  function reject(id: string) {
    const reason = window.prompt("Rejection reason (required, shown to the seller):");
    if (reason === null) return;
    if (!reason.trim()) {
      setNoticeKind("error");
      setNotice("A rejection reason is required.");
      return;
    }
    void act(id, "reject", { reason: reason.trim() });
  }

  function remove(id: string) {
    const reason = window.prompt("Removal reason (optional):");
    if (reason === null) return;
    void act(id, "remove", reason.trim() ? { reason: reason.trim() } : {});
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="admin-listing-status" className="text-sm font-medium">
          Status
        </label>
        <select
          id="admin-listing-status"
          value={status}
          onChange={(e) => {
            setLoading(true);
            setStatus(e.target.value);
          }}
          className="h-10 rounded-lg border border-input bg-surface px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="sold">Sold</option>
          <option value="removed">Removed</option>
        </select>
      </div>

      {notice ? (
        <p
          role="status"
          className={
            noticeKind === "error"
              ? "rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-foreground"
              : "rounded-lg border border-info/30 bg-info-soft px-4 py-3 text-sm text-foreground"
          }
        >
          {notice}
        </p>
      ) : null}

      <div className="rounded-xl border border-border bg-surface shadow-sm">
        <Table className="min-w-[640px]">
          <TableHeader>
            <TableRow>
              <TableHead>Listing</TableHead>
              <TableHead className="hidden sm:table-cell">Category</TableHead>
              <TableHead className="hidden md:table-cell">Seller</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell colSpan={6}><Skeleton className="h-5 w-full" /></TableCell>
                </TableRow>
              ))
            ) : rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                  No listings found.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((l) => (
                <TableRow key={l._id}>
                  <TableCell className="max-w-72 font-medium whitespace-normal">
                    <div className="flex items-center gap-3">
                      <span className="relative size-12 shrink-0 overflow-hidden rounded-lg border border-border bg-surface-muted">
                        {l.images?.[0] ? (
                          <Image src={l.images[0]} alt="" fill sizes="48px" className="object-cover" />
                        ) : (
                          <span className="flex size-full items-center justify-center text-xs text-muted-foreground">No image</span>
                        )}
                      </span>
                      <span>
                        {l.title}
                        {l.status === "rejected" && l.rejectionReason ? (
                          <span className="block text-xs font-normal text-danger">
                            Reason: {l.rejectionReason}
                          </span>
                        ) : null}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">{l.categoryName ?? "—"}</TableCell>
                  <TableCell className="hidden md:table-cell">{l.sellerName ?? "—"}</TableCell>
                  <TableCell>{formatPrice(l.price, l.currency ?? "BDT")}</TableCell>
                  <TableCell>
                    <div className="flex gap-1.5">
                      <Badge variant={statusVariant(l.status)}>{l.status}</Badge>
                      {l.isFeatured ? <Badge variant="highlight">Featured</Badge> : null}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap justify-end gap-1.5">
                      {l.status === "pending" ? (
                        <>
                          <Button size="sm" onClick={() => void act(l._id, "approve")}>
                            Approve
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => reject(l._id)}>
                            Reject
                          </Button>
                        </>
                      ) : null}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => void act(l._id, l.isFeatured ? "unfeature" : "feature")}
                      >
                        {l.isFeatured ? "Unfeature" : "Feature"}
                      </Button>
                      {l.status !== "removed" ? (
                        <Button size="sm" variant="danger" onClick={() => remove(l._id)}>
                          Remove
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
