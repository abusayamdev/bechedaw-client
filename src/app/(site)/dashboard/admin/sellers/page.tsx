"use client";

import * as React from "react";
import Link from "next/link";

import { apiFetch, apiFetchWithMeta } from "@/lib/api-client";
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

interface SellerUser {
  _id: string;
  name?: string;
  email?: string;
  sellerStatus?: string;
  businessName?: string;
  isBanned?: boolean;
  createdAt?: string;
}

interface Application {
  _id: string;
  userId: string;
  userName?: string | null;
  userEmail?: string | null;
  businessName: string;
  businessDescription: string;
  nidOrDocument?: string | null;
  status: string;
  rejectionReason?: string | null;
  createdAt: string;
}

const statusVariant = (s?: string) =>
  s === "approved" ? "success" : s === "pending" ? "warning" : "danger";

export default function AdminSellersPage() {
  const [rows, setRows] = React.useState<SellerUser[]>([]);
  const [apps, setApps] = React.useState<Application[] | null>(null);
  const [status, setStatus] = React.useState("");
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [notice, setNotice] = React.useState("");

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
    apiFetch<Application[]>("/admin/sellers/applications?status=pending")
      .then((data) => {
        if (!cancelled) setApps(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (!cancelled) setApps([]);
      });
    return () => {
      cancelled = true;
    };
  }, [status]);

  async function reviewApplication(id: string, action: "approve" | "reject") {
    setNotice("");
    let reason = "";
    if (action === "reject") {
      reason = window.prompt("Rejection reason (required):") ?? "";
      if (!reason.trim()) {
        setNotice("A rejection reason is required.");
        return;
      }
    }
    try {
      await apiFetch(`/admin/sellers/applications/${id}/${action}`, {
        method: "POST",
        body: action === "reject" ? JSON.stringify({ reason: reason.trim() }) : undefined,
      });
      setNotice(`Application ${action}d.`);
      setApps((prev) => (prev ?? []).filter((a) => a._id !== id));
      setLoading(true);
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Review failed.");
    }
  }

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

      {apps !== null && apps.length > 0 ? (
        <div className="rounded-xl border border-border bg-surface shadow-sm">
          <div className="border-b border-border px-4 py-3">
            <h2 className="font-semibold">Pending applications</h2>
          </div>
          <Table className="min-w-[640px]">
            <TableHeader>
              <TableRow>
                <TableHead>Applicant</TableHead>
                <TableHead className="hidden sm:table-cell">Business</TableHead>
                <TableHead className="hidden md:table-cell">Document</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {apps.map((a) => (
                <TableRow key={a._id}>
                  <TableCell className="max-w-40 font-medium whitespace-normal">
                    {a.userName ?? "—"}
                    <span className="block text-xs font-normal text-muted-foreground">
                      {a.userEmail ?? ""}
                    </span>
                  </TableCell>
                  <TableCell className="hidden max-w-48 whitespace-normal sm:table-cell">
                    {a.businessName}
                    <span className="block text-xs text-muted-foreground">{a.businessDescription}</span>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {a.nidOrDocument === "stored" ? (
                      <Badge variant="secondary">document attached</Badge>
                    ) : (
                      "—"
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap justify-end gap-1.5">
                      <Button size="sm" onClick={() => void reviewApplication(a._id, "approve")}>
                        Approve
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => void reviewApplication(a._id, "reject")}>
                        Reject
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : null}

      <div className="rounded-xl border border-border bg-surface shadow-sm">
        <Table className="min-w-[640px]">
          <TableHeader>
            <TableRow>
              <TableHead>Seller</TableHead>
              <TableHead className="hidden sm:table-cell">Business</TableHead>
              <TableHead className="hidden md:table-cell">Email</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden md:table-cell">Joined</TableHead>
              <TableHead className="text-right">Seller</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell colSpan={6}>
                    <Skeleton className="h-5 w-full" />
                  </TableCell>
                </TableRow>
              ))
            ) : rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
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
                  <TableCell className="text-right">
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/dashboard/admin/users/${u._id}`}>View listings & sales</Link>
                    </Button>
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
