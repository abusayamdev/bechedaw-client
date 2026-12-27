"use client";

import * as React from "react";
import Link from "next/link";
import { Search } from "lucide-react";

import { apiFetch, apiFetchWithMeta } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface AdminUser {
  _id: string;
  name?: string;
  email?: string;
  role?: string;
  sellerStatus?: string;
  isBanned?: boolean;
  businessName?: string;
  createdAt?: string;
}

const roleVariant = (role?: string) =>
  role === "admin" ? "primary" : role === "seller" ? "secondary" : "outline";

export default function AdminUsersPage() {
  const { data: session } = authClient.useSession();
  const selfId = session?.user?.id;
  const [rows, setRows] = React.useState<AdminUser[]>([]);
  const [total, setTotal] = React.useState(0);
  const [page, setPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [searchInput, setSearchInput] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [loading, setLoading] = React.useState(true);
  const [notice, setNotice] = React.useState("");
  const [noticeKind, setNoticeKind] = React.useState<"info" | "error">("info");

  const loadUsers = React.useCallback(async () => {
    try {
      const qs = new URLSearchParams({ page: String(page), limit: "10" });
      if (search) qs.set("search", search);
      const { data, meta } = await apiFetchWithMeta<AdminUser[]>(`/admin/users?${qs}`);
      setRows(Array.isArray(data) ? data : []);
      setTotal(meta?.total ?? data.length);
      setTotalPages(meta?.totalPages ?? 1);
    } catch (e) {
      setNoticeKind("error");
      setNotice(e instanceof Error ? e.message : "Could not load users.");
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const qs = new URLSearchParams({ page: String(page), limit: "10" });
        if (search) qs.set("search", search);
        const { data, meta } = await apiFetchWithMeta<AdminUser[]>(`/admin/users?${qs}`);
        if (cancelled) return;
        setRows(Array.isArray(data) ? data : []);
        setTotal(meta?.total ?? data.length);
        setTotalPages(meta?.totalPages ?? 1);
      } catch (e) {
        if (!cancelled) {
          setNoticeKind("error");
          setNotice(e instanceof Error ? e.message : "Could not load users.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [page, search]);

  async function act(path: string, successMessage: string) {
    setNotice("");
    setLoading(true);
    try {
      await apiFetch(path, { method: "POST" });
      setNoticeKind("info");
      setNotice(successMessage);
      await loadUsers();
    } catch (e) {
      setNoticeKind("error");
      setNotice(e instanceof Error ? e.message : "Action failed.");
    }
  }

  return (
    <div className="space-y-4">
      <form
        className="flex max-w-md gap-2"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          setLoading(true);
          setPage(1);
          setSearch(searchInput.trim());
        }}
      >
        <div className="relative flex-1">
          <Label htmlFor="admin-user-search" className="sr-only">
            Search users by name or email
          </Label>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            id="admin-user-search"
            type="search"
            placeholder="Search by name or email…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button type="submit" variant="outline">
          Search
        </Button>
      </form>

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
              <TableHead>Name</TableHead>
              <TableHead className="hidden sm:table-cell">Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden md:table-cell">Joined</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell colSpan={6}>
                    <Skeleton className="h-5 w-full" />
                  </TableCell>
                </TableRow>
              ))
            ) : rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                  No users found.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((u) => (
                <TableRow key={u._id}>
                  <TableCell className="font-medium">{u.name ?? "—"}</TableCell>
                  <TableCell className="hidden sm:table-cell">{u.email ?? "—"}</TableCell>
                  <TableCell>
                    <Badge variant={roleVariant(u.role)}>{u.role ?? "user"}</Badge>
                  </TableCell>
                  <TableCell>
                    {u.isBanned ? (
                      <Badge variant="danger">Banned</Badge>
                    ) : u.role === "seller" ? (
                      <Badge
                        variant={
                          u.sellerStatus === "approved"
                            ? "success"
                            : u.sellerStatus === "pending"
                              ? "warning"
                              : "secondary"
                        }
                      >
                        {u.sellerStatus ?? "pending"}
                      </Badge>
                    ) : (
                      <span className="text-muted-foreground">Active</span>
                    )}
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/dashboard/admin/users/${u._id}`}>View</Link>
                      </Button>
                      {u.role === "user" ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => act(`/admin/users/${u._id}/promote-seller`, `${u.email} promoted to approved seller.`)}
                        >
                          Promote
                        </Button>
                      ) : null}
                      {u.isBanned ? (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={u._id === selfId}
                          onClick={() => act(`/admin/users/${u._id}/unban`, `${u.email} unbanned.`)}
                        >
                          Unban
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="danger"
                          disabled={u._id === selfId}
                          onClick={() => act(`/admin/users/${u._id}/ban`, `${u.email} banned.`)}
                        >
                          Ban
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

      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
        <span>
          Page {page} of {totalPages} · {total} users{search ? ` matching “${search}”` : ""}
        </span>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1 || loading}
            onClick={() => {
              setLoading(true);
              setPage((p) => Math.max(1, p - 1));
            }}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={loading || page >= totalPages}
            onClick={() => {
              setLoading(true);
              setPage((p) => p + 1);
            }}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
