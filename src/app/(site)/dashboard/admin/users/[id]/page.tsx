"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

import { apiFetch } from "@/lib/api-client";
import { formatPrice } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface DetailUser {
  _id: string;
  name?: string;
  email?: string;
  image?: string | null;
  phone?: string | null;
  address?: string | null;
  role?: string;
  sellerStatus?: string;
  isBanned?: boolean;
  businessName?: string | null;
  businessDescription?: string | null;
  createdAt?: string;
}

interface DetailOrder {
  _id: string;
  listingTitle?: string | null;
  amount?: number | null;
  currency?: string;
  status?: string | null;
  paymentStatus?: string | null;
  createdAt?: string | null;
}

interface DetailListing {
  _id: string;
  title?: string | null;
  price?: number | null;
  status?: string | null;
}

interface Detail {
  user: DetailUser;
  ordersAsBuyer: number;
  ordersAsSeller: number;
  listingsCount: number;
  recentOrders: DetailOrder[];
  listings: DetailListing[];
}

export default function AdminUserDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [data, setData] = React.useState<Detail | null>(null);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    let cancelled = false;
    apiFetch<Detail>(`/admin/users/${id}`)
      .then((d) => {
        if (!cancelled) setData(d);
      })
      .catch((e: unknown) => {
        if (!cancelled)
          setError(e instanceof Error ? e.message : "Could not load this user.");
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (error) {
    return (
      <p role="alert" className="rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-foreground">
        {error}
      </p>
    );
  }

  if (!data) {
    return (
      <div className="space-y-3" aria-busy="true">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  const u = data.user;

  return (
    <div className="space-y-4">
      <Card className="gap-0 py-0">
        <CardHeader className="pt-5">
          <CardTitle className="flex flex-wrap items-center gap-3">
            {u.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={u.image} alt="" className="size-12 rounded-full border border-border object-cover" />
            ) : null}
            <span>{u.name ?? "User"}</span>
            <Badge>{u.role ?? "user"}</Badge>
            {u.isBanned ? <Badge variant="danger">Banned</Badge> : null}
            {u.role === "seller" ? <Badge variant="secondary">{u.sellerStatus ?? "pending"}</Badge> : null}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-1 pb-5 text-sm">
          <p><span className="text-muted-foreground">Email:</span> {u.email ?? "—"}</p>
          <p><span className="text-muted-foreground">Phone:</span> {u.phone ?? "—"}</p>
          <p><span className="text-muted-foreground">Address:</span> {u.address ?? "—"}</p>
          {u.businessName ? (
            <p><span className="text-muted-foreground">Business:</span> {u.businessName}</p>
          ) : null}
          {u.businessDescription ? (
            <p><span className="text-muted-foreground">About:</span> {u.businessDescription}</p>
          ) : null}
          <p><span className="text-muted-foreground">Joined:</span> {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}</p>
          <p className="pt-1 font-mono text-xs text-muted-foreground">User ID: {u._id}</p>
        </CardContent>
      </Card>

      <div className="grid gap-3 sm:grid-cols-3">
        <Card className="gap-0 py-0">
          <CardContent className="p-4">
            <p className="text-2xl font-bold">{data.ordersAsBuyer}</p>
            <p className="text-sm text-muted-foreground">Orders as buyer</p>
          </CardContent>
        </Card>
        <Card className="gap-0 py-0">
          <CardContent className="p-4">
            <p className="text-2xl font-bold">{data.ordersAsSeller}</p>
            <p className="text-sm text-muted-foreground">Sales as seller</p>
          </CardContent>
        </Card>
        <Card className="gap-0 py-0">
          <CardContent className="p-4">
            <p className="text-2xl font-bold">{data.listingsCount}</p>
            <p className="text-sm text-muted-foreground">Listings</p>
          </CardContent>
        </Card>
      </div>

      <Card className="gap-0 py-0">
        <CardHeader className="pt-5">
          <CardTitle>Recent orders</CardTitle>
        </CardHeader>
        <CardContent className="pb-5">
          {data.recentOrders.length === 0 ? (
            <p className="text-sm text-muted-foreground">No orders yet.</p>
          ) : (
            <Table className="min-w-[560px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead className="text-right">Order</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.recentOrders.map((o) => (
                  <TableRow key={o._id}>
                    <TableCell className="font-medium">{o.listingTitle ?? "—"}</TableCell>
                    <TableCell>{o.amount != null ? formatPrice(o.amount, o.currency ?? "BDT") : "—"}</TableCell>
                    <TableCell>{o.status ?? "—"}</TableCell>
                    <TableCell>{o.paymentStatus ?? "—"}</TableCell>
                    <TableCell className="text-right">
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/dashboard/orders/${o._id}`}>View</Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {u.role === "seller" ? (
        <Card className="gap-0 py-0">
          <CardHeader className="pt-5">
            <CardTitle>This seller&apos;s listings</CardTitle>
          </CardHeader>
          <CardContent className="pb-5">
            {data.listings.length === 0 ? (
              <p className="text-sm text-muted-foreground">No listings yet.</p>
            ) : (
              <Table className="min-w-[560px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Listing</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.listings.map((l) => (
                    <TableRow key={l._id}>
                      <TableCell className="font-medium">{l.title ?? "—"}</TableCell>
                      <TableCell>{l.price != null ? formatPrice(l.price) : "—"}</TableCell>
                      <TableCell>{l.status ?? "—"}</TableCell>
                      <TableCell className="text-right">
                        <Button asChild size="sm" variant="outline">
                          <Link href={`/listings/${l._id}`}>View</Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
