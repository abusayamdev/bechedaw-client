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
import { OrderThumb } from "@/components/orders/order-thumb";

interface SellerAnalytics {
  totals: {
    totalOrders: number;
    paidOrders: number;
    revenue: number;
    pendingShipments: number;
    delivered: number;
  };
  ordersByStatus: Record<string, number>;
  listingsByStatus: Record<string, number>;
  monthlySales: { _id: string; revenue: number; orders: number }[];
  topListings: { title: string; orders: number; revenue: number }[];
}

interface SellerOverview extends SellerAnalytics {
  totalListings: number;
  pendingListings: number;
  approvedListings: number;
  soldListings: number;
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
        const [analytics, sales] = await Promise.all([
          apiFetch<SellerAnalytics>("/orders/sales/analytics"),
          apiFetch<OrderData[]>("/orders/sales/me"),
        ]);
        if (cancelled) return;
        const byStatus = analytics.listingsByStatus ?? {};
        const totalListings = Object.values(byStatus).reduce((sum, n) => sum + n, 0);
        setStats({
          ...analytics,
          totalListings,
          pendingListings: byStatus.pending ?? 0,
          approvedListings: byStatus.approved ?? 0,
          soldListings: byStatus.sold ?? 0,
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
    { label: "Orders Received", value: String(stats.totals.totalOrders), sub: `${stats.totals.pendingShipments} pending shipment${stats.totals.pendingShipments === 1 ? "" : "s"} · ${stats.totals.delivered} delivered`, Icon: ShoppingBag },
    { label: "Sales Revenue", value: formatPrice(stats.totals.revenue), sub: `${stats.totals.paidOrders} paid order${stats.totals.paidOrders === 1 ? "" : "s"}`, Icon: CreditCard },
  ];
  const maxMonthlyRevenue = Math.max(1, ...stats.monthlySales.map((m) => m.revenue));
  const maxTopOrders = Math.max(1, ...stats.topListings.map((t) => t.orders));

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

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="gap-0 py-0">
          <CardHeader className="pt-5">
            <CardTitle>Monthly sales (last 6 months)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 pb-5">
            {stats.monthlySales.length === 0 ? (
              <p className="text-sm text-muted-foreground">No paid sales yet.</p>
            ) : (
              stats.monthlySales.map((m) => (
                <div key={m._id} className="flex items-center gap-3 text-sm">
                  <span className="w-16 shrink-0 text-muted-foreground">{m._id}</span>
                  <span className="h-3 min-w-1 flex-1 overflow-hidden rounded-full bg-surface-muted">
                    <span
                      aria-hidden="true"
                      className="block h-full rounded-full bg-primary"
                      style={{ width: `${Math.max(4, (m.revenue / maxMonthlyRevenue) * 100)}%` }}
                    />
                  </span>
                  <span className="w-24 shrink-0 text-right font-medium">
                    {formatPrice(m.revenue)}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="gap-0 py-0">
          <CardHeader className="pt-5">
            <CardTitle>Top listings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 pb-5">
            {stats.topListings.length === 0 ? (
              <p className="text-sm text-muted-foreground">No orders yet.</p>
            ) : (
              stats.topListings.map((t) => (
                <div key={t.title} className="flex items-center gap-3 text-sm">
                  <span className="w-32 shrink-0 truncate" title={t.title}>
                    {t.title}
                  </span>
                  <span className="h-3 min-w-1 flex-1 overflow-hidden rounded-full bg-surface-muted">
                    <span
                      aria-hidden="true"
                      className="block h-full rounded-full bg-info"
                      style={{ width: `${Math.max(4, (t.orders / maxTopOrders) * 100)}%` }}
                    />
                  </span>
                  <span className="w-24 shrink-0 text-right font-medium">
                    {t.orders} order{t.orders === 1 ? "" : "s"}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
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
                href={`/dashboard/orders/${o._id}`}
                className="flex items-center gap-3 rounded-lg border border-border px-3 py-2 transition-colors hover:bg-surface-muted"
              >
                <OrderThumb src={o.listingImageSnapshot} alt="" className="size-11" />
                <span className="min-w-0 flex-1">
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
