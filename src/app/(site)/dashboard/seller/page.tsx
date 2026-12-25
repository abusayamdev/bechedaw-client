"use client";

import * as React from "react";
import Link from "next/link";
import {
  ClipboardList,
  Clock3,
  CreditCard,
  LogOut,
  Package,
  ShoppingBag,
  XCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";

import { apiFetch } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import { formatPrice } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { orderStatusVariant, type OrderData } from "@/components/orders/order-meta";

interface SellerOverview {
  totalListings: number;
  pendingListings: number;
  approvedListings: number;
  soldListings: number;
  totalOrders: number;
  revenue: number;
  pendingShipments: number;
  recentOrders: OrderData[];
}

export default function SellerOverviewPage() {
  const router = useRouter();
  const { data } = authClient.useSession();
  const rawUser = data?.user;
  const user = rawUser as
    | (typeof rawUser & {
        role?: string;
        sellerStatus?: string;
        businessName?: string;
      })
    | undefined;
  const approved = user?.sellerStatus === "approved";

  const [stats, setStats] = React.useState<SellerOverview | null>(null);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    if (!approved) return;
    let cancelled = false;
    (async () => {
      try {
        const [mine, sales] = await Promise.all([
          apiFetch<{ status: string }[]>("/listings/seller/listings?page=1&limit=100"),
          apiFetch<OrderData[]>("/orders/sales/me"),
        ]);
        if (cancelled) return;
        const totalListings = mine?.length ?? 0;
        const revenue = (sales ?? [])
          .filter((o) => o.paymentStatus === "paid" && o.status !== "cancelled")
          .reduce((sum, o) => sum + o.amount, 0);
        setStats({
          totalListings,
          pendingListings: mine.filter((l) => l.status === "pending").length,
          approvedListings: mine.filter((l) => l.status === "approved").length,
          soldListings: mine.filter((l) => l.status === "sold").length,
          totalOrders: sales?.length ?? 0,
          revenue,
          pendingShipments: (sales ?? []).filter((o) => o.status === "confirmed").length,
          recentOrders: (sales ?? []).slice(0, 5),
        });
      } catch (e) {
        if (!cancelled)
          setError(e instanceof Error ? e.message : "Could not load your overview.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [approved]);

  if (!user) return null;

  if (!approved) {
    return (
      <Card className="max-w-md gap-0 py-0">
        <CardHeader className="pt-5">
          <CardTitle>{user.name}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pb-5">
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">seller</Badge>
            <Badge variant={user.sellerStatus === "pending" ? "warning" : "danger"}>
              {user.sellerStatus === "pending" ? "Approval pending" : "Application rejected"}
            </Badge>
          </div>
          {user.sellerStatus === "pending" ? (
            <p className="flex items-start gap-2 rounded-lg border border-warning/30 bg-warning-soft px-3 py-2.5 text-sm text-foreground">
              <Clock3 className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
              Your seller application is under review. You will be able to
              create listings once an admin approves it.
            </p>
          ) : (
            <p className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger-soft px-3 py-2.5 text-sm text-foreground">
              <XCircle className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden="true" />
              Your seller application was rejected. You can still buy as a
              customer, and apply again later.
            </p>
          )}
          <Button
            variant="outline"
            onClick={() => {
              void authClient.signOut().then(() => router.push("/login"));
            }}
          >
            <LogOut aria-hidden="true" />
            Logout
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <p role="alert" className="rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-foreground">
        {error}
      </p>
    );
  }
  if (!stats) {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  const cards = [
    { label: "Total Listings", value: String(stats.totalListings), sub: `${stats.approvedListings} active · ${stats.pendingListings} pending · ${stats.soldListings} sold`, Icon: ClipboardList },
    { label: "Orders Received", value: String(stats.totalOrders), sub: `${stats.pendingShipments} pending shipment${stats.pendingShipments === 1 ? "" : "s"}`, Icon: ShoppingBag },
    { label: "Sales Revenue", value: formatPrice(stats.revenue), sub: "paid orders", Icon: CreditCard },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map(({ label, value, sub, Icon }) => (
          <Card key={label} className="gap-0 py-0">
            <CardContent className="space-y-2 p-4">
              <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Icon className="size-4 text-primary" aria-hidden="true" />
                {label}
              </p>
              <p className="text-2xl font-bold text-foreground">{value}</p>
              <p className="text-xs text-muted-foreground">{sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="gap-0 py-0">
        <CardHeader className="pt-5">
          <CardTitle>Recent orders</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 pb-5">
          {stats.recentOrders.length === 0 ? (
            <p className="text-sm text-muted-foreground">No orders yet.</p>
          ) : (
            stats.recentOrders.map((o) => (
              <Link
                key={o._id}
                href={`/dashboard/user/orders/${o._id}`}
                className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2 transition-colors hover:bg-surface-muted"
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">{o.listingTitleSnapshot}</span>
                  <span className="block text-xs text-muted-foreground">
                    {o.buyerName ?? "Buyer"} · {formatPrice(o.amount, o.currency ?? "BDT")}
                  </span>
                </span>
                <Badge variant={orderStatusVariant(o.status)}>{o.status}</Badge>
              </Link>
            ))
          )}
          <Button asChild variant="outline" size="sm" className="mt-2">
            <Link href="/dashboard/seller/sales">
              <Package aria-hidden="true" />
              All sales
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
