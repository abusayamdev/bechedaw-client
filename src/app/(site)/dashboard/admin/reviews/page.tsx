"use client";

import * as React from "react";
import { Star } from "lucide-react";

import { apiFetch } from "@/lib/api-client";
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

interface AdminReview {
  _id: string;
  reviewerName?: string | null;
  listingTitle?: string | null;
  rating: number;
  comment: string;
  moderationState: string;
  createdAt: string;
}

export default function AdminReviewsPage() {
  const [rows, setRows] = React.useState<AdminReview[] | null>(null);
  const [state, setState] = React.useState("");
  const [notice, setNotice] = React.useState("");
  const [confirmId, setConfirmId] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    try {
      const qs = state ? `?moderationState=${state}` : "";
      const data = await apiFetch<AdminReview[]>(`/admin/reviews${qs}`);
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Could not load reviews.");
    }
  }, [state]);

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const qs = state ? `?moderationState=${state}` : "";
        const data = await apiFetch<AdminReview[]>(`/admin/reviews${qs}`);
        if (!cancelled) setRows(Array.isArray(data) ? data : []);
      } catch (e) {
        if (!cancelled)
          setNotice(e instanceof Error ? e.message : "Could not load reviews.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [state]);

  async function remove(id: string) {
    setNotice("");
    try {
      await apiFetch(`/admin/reviews/${id}/remove`, { method: "POST" });
      setNotice("Review removed.");
      setConfirmId(null);
      await load();
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Could not remove this review.");
    }
  }

  async function restore(id: string) {
    setNotice("");
    try {
      await apiFetch(`/admin/reviews/${id}/restore`, { method: "POST" });
      setNotice("Review restored and visible again.");
      await load();
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Could not restore this review.");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="admin-review-state" className="text-sm font-medium">
          Moderation
        </label>
        <select
          id="admin-review-state"
          value={state}
          onChange={(e) => {
            setRows(null);
            setState(e.target.value);
          }}
          className="h-10 rounded-lg border border-input bg-surface px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">All reviews</option>
          <option value="visible">Visible</option>
          <option value="removed">Removed</option>
        </select>
      </div>

      {notice ? (
        <p role="status" className="rounded-lg border border-info/30 bg-info-soft px-4 py-3 text-sm text-foreground">
          {notice}
        </p>
      ) : null}

      <div className="rounded-xl border border-border bg-surface shadow-sm">
        <Table className="min-w-[640px]">
          <TableHeader>
            <TableRow>
              <TableHead>Reviewer</TableHead>
              <TableHead className="hidden sm:table-cell">Item</TableHead>
              <TableHead>Rating</TableHead>
              <TableHead className="max-w-64">Comment</TableHead>
              <TableHead>State</TableHead>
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
                  No reviews found.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((r) => (
                <TableRow key={r._id}>
                  <TableCell className="font-medium">{r.reviewerName ?? "—"}</TableCell>
                  <TableCell className="hidden max-w-48 whitespace-normal sm:table-cell">
                    {r.listingTitle ?? "—"}
                  </TableCell>
                  <TableCell>
                    <span className="flex items-center gap-1 font-semibold text-warning">
                      <Star className="size-4 fill-current" aria-hidden="true" />
                      {r.rating}
                    </span>
                  </TableCell>
                  <TableCell className="max-w-64 whitespace-normal text-muted-foreground">
                    {r.comment}
                  </TableCell>
                  <TableCell>
                    <Badge variant={r.moderationState === "removed" ? "danger" : "success"}>
                      {r.moderationState}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end">
                      {r.moderationState === "visible" ? (
                        confirmId === r._id ? (
                          <Button size="sm" variant="danger" onClick={() => void remove(r._id)}>
                            Confirm removal
                          </Button>
                        ) : (
                          <Button size="sm" variant="outline" onClick={() => setConfirmId(r._id)}>
                            Remove
                          </Button>
                        )
                      ) : (
                        <Button size="sm" variant="outline" onClick={() => void restore(r._id)}>
                          Restore
                        </Button>
                      )}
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
