"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Clock3 } from "lucide-react";

import { apiFetch, apiFetchWithMeta } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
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

interface OwnListing {
  _id: string;
  title: string;
  images?: string[];
  price: number;
  currency?: string;
  status: string;
  views?: number;
  isFeatured?: boolean;
  createdAt?: string;
}

const statusVariant = (s: string) =>
  s === "approved"
    ? "success"
    : s === "pending"
      ? "warning"
      : s === "rejected" || s === "removed"
        ? "danger"
        : "secondary";

export default function SellerListingsPage() {
  const { data: session } = authClient.useSession();
  const rawUser = session?.user;
  const user = rawUser as
    | (typeof rawUser & { sellerStatus?: string })
    | undefined;
  const approved = user?.sellerStatus === "approved";

  const [rows, setRows] = React.useState<OwnListing[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [notice, setNotice] = React.useState("");
  const [noticeKind, setNoticeKind] = React.useState<"info" | "error">("info");
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    try {
      const { data } = await apiFetchWithMeta<OwnListing[]>("/seller/listings?page=1&limit=50");
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Could not load your listings.");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (!approved) return;
    let cancelled = false;
    (async () => {
      try {
        const { data } = await apiFetchWithMeta<OwnListing[]>("/listings/seller/listings?page=1&limit=50");
        if (!cancelled) setRows(Array.isArray(data) ? data : []);
      } catch (e) {
        if (!cancelled) {
          setNoticeKind("error");
          setNotice(e instanceof Error ? e.message : "Could not load your listings.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [approved]);

  async function handleDelete(id: string) {
    setNotice("");
    try {
      await apiFetch(`/listings/${id}`, { method: "DELETE" });
      setNoticeKind("info");
      setNotice("Listing removed. Past orders keep their records.");
      setConfirmDeleteId(null);
      await load();
    } catch (e) {
      setNoticeKind("error");
      setNotice(e instanceof Error ? e.message : "Could not delete this listing.");
    }
  }

  if (!approved) {
    return (
      <section className="max-w-md rounded-xl border border-warning/30 bg-warning-soft px-5 py-8">
        <h2 className="flex items-center gap-2 font-semibold text-foreground">
          <Clock3 className="size-5 text-warning" aria-hidden="true" />
          Seller approval {user?.sellerStatus === "rejected" ? "required" : "pending"}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Only approved sellers can create and manage listings. Your current
          status: {user?.sellerStatus ?? "not applied"}.
        </p>
      </section>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          New listings start as <strong>pending</strong> until an admin approves them.
        </p>
        <Button asChild size="sm">
          <Link href="/dashboard/seller/listings/create">New listing</Link>
        </Button>
      </div>

      {notice ? (
        <p
          role="status"
          className={
            noticeKind === "error"
              ? "rounded-lg border border-danger/30 bg-danger-soft px-3 py-2.5 text-sm text-foreground"
              : "rounded-lg border border-info/30 bg-info-soft px-3 py-2.5 text-sm text-foreground"
          }
        >
          {notice}
        </p>
      ) : null}

      <div className="rounded-xl border border-border bg-surface shadow-sm">
        <Table className="min-w-[640px]">
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden sm:table-cell">Views</TableHead>
              <TableHead className="hidden md:table-cell">Created</TableHead>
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
                  No listings yet — create your first one.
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
                      <span>{l.title}</span>
                    </div>
                  </TableCell>
                  <TableCell>{formatPrice(l.price, l.currency ?? "BDT")}</TableCell>
                  <TableCell>
                    <div className="flex gap-1.5">
                      <Badge variant={statusVariant(l.status)}>{l.status}</Badge>
                      {l.isFeatured ? <Badge variant="highlight">Featured</Badge> : null}
                    </div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">{l.views ?? 0}</TableCell>
                  <TableCell className="hidden md:table-cell">{l.createdAt ? new Date(l.createdAt).toLocaleDateString() : "—"}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/dashboard/seller/listings/${l._id}/edit`}>Edit</Link>
                      </Button>
                      {confirmDeleteId === l._id ? (
                        <Button size="sm" variant="danger" onClick={() => void handleDelete(l._id)}>
                          Confirm delete
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setConfirmDeleteId(l._id)}
                        >
                          Delete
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
