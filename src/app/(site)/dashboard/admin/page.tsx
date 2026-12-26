"use client";

import * as React from "react";
import { CreditCard, ClipboardList, ShoppingBag, Users, UserCheck } from "lucide-react";

import { apiFetch } from "@/lib/api-client";
import { formatPrice } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface Analytics {
  totals: { users: number; sellers: number; listings: number; orders: number; revenue: number };
  usersByRole: Record<string, number>;
  sellersByStatus: { pending: number; approved: number; rejected: number };
  listingsByStatus: Record<string, number>;
  ordersByStatus: Record<string, number>;
  paymentsByStatus: Record<string, number>;
  pendingApplications: number;
  monthlyUsers: { _id: string; count: number }[];
  monthlyOrders: { _id: string; count: number }[];
  monthlySales: { _id: string; revenue: number; payments: number }[];
  popularCategories: { name: string; listings: number; avgPrice: number }[];
}

function BarRow({
  label,
  value,
  display,
  max,
  tone = "bg-primary",
}: {
  label: string;
  value: number;
  display?: string;
  max: number;
  tone?: string;
}) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="w-16 shrink-0 truncate text-muted-foreground">{label}</span>
      <span className="h-3 min-w-1 flex-1 overflow-hidden rounded-full bg-surface-muted">
        <span
          aria-hidden="true"
          className={cn("block h-full rounded-full", tone)}
          style={{ width: `${Math.max(4, (value / max) * 100)}%` }}
        />
      </span>
      <span className="w-20 shrink-0 text-right font-medium">{display ?? value}</span>
    </div>
  );
}

export default function AdminOverviewPage() {
  const [data, setData] = React.useState<Analytics | null>(null);
  const [error, setError] = React.useState("");

  const load = React.useCallback(() => {
    apiFetch<Analytics>("/admin/analytics")
      .then(setData)
      .catch((e: unknown) =>
        setError(e instanceof Error ? e.message : "Could not load analytics."),
      );
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  if (error) {
    return (
      <div className="space-y-4">
        <p role="alert" className="rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-foreground">
          {error}
        </p>
        <Button
          variant="outline"
          onClick={() => {
            setError("");
            load();
          }}
        >
          Retry
        </Button>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5" aria-busy="true">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-28 w-full" />
        ))}
      </div>
    );
  }

  const stats = [
    { label: "Total Users", value: String(data.totals.users), Icon: Users },
    { label: "Sellers", value: String(data.totals.sellers), Icon: UserCheck },
    { label: "Listings", value: String(data.totals.listings), Icon: ClipboardList },
    { label: "Orders", value: String(data.totals.orders), Icon: ShoppingBag },
    { label: "Revenue (paid)", value: formatPrice(data.totals.revenue), Icon: CreditCard },
  ];
  const maxMonthlyUsers = Math.max(1, ...data.monthlyUsers.map((m) => m.count));
  const maxMonthlyOrders = Math.max(1, ...data.monthlyOrders.map((m) => m.count));
  const maxMonthlyRevenue = Math.max(1, ...data.monthlySales.map((m) => m.revenue));
  const maxCategory = Math.max(1, ...data.popularCategories.map((c) => c.listings));
  const listingStatuses = Object.entries(data.listingsByStatus);
  const orderStatuses = Object.entries(data.ordersByStatus);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {stats.map(({ label, value, Icon }) => (
          <Card key={label} className="gap-0 py-0">
            <CardContent className="space-y-2 p-4">
              <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Icon className="size-4 text-primary" aria-hidden="true" />
                {label}
              </p>
              <p className="text-2xl font-bold text-foreground">{value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="gap-0 py-0">
          <CardHeader className="pt-5">
            <CardTitle>Monthly orders (last 6 months)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 pb-5">
            {data.monthlyOrders.length === 0 ? (
              <p className="text-sm text-muted-foreground">No orders yet.</p>
            ) : (
              data.monthlyOrders.map((m) => (
                <BarRow key={m._id} label={m._id} value={m.count} max={maxMonthlyOrders} />
              ))
            )}
          </CardContent>
        </Card>

        <Card className="gap-0 py-0">
          <CardHeader className="pt-5">
            <CardTitle>Monthly revenue — paid (last 6 months)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 pb-5">
            {data.monthlySales.length === 0 ? (
              <p className="text-sm text-muted-foreground">No paid payments yet.</p>
            ) : (
              data.monthlySales.map((m) => (
                <BarRow
                  key={m._id}
                  label={m._id}
                  value={m.revenue}
                  display={formatPrice(m.revenue)}
                  max={maxMonthlyRevenue}
                  tone="bg-success"
                />
              ))
            )}
          </CardContent>
        </Card>

        <Card className="gap-0 py-0">
          <CardHeader className="pt-5">
            <CardTitle>New users (last 6 months)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 pb-5">
            {data.monthlyUsers.length === 0 ? (
              <p className="text-sm text-muted-foreground">No sign-ups yet.</p>
            ) : (
              data.monthlyUsers.map((m) => (
                <BarRow key={m._id} label={m._id} value={m.count} max={maxMonthlyUsers} />
              ))
            )}
          </CardContent>
        </Card>

        <Card className="gap-0 py-0">
          <CardHeader className="pt-5">
            <CardTitle>Popular categories</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 pb-5">
            {data.popularCategories.length === 0 ? (
              <p className="text-sm text-muted-foreground">No listings yet.</p>
            ) : (
              data.popularCategories.map((c) => (
                <BarRow
                  key={c.name}
                  label={c.name}
                  value={c.listings}
                  display={`${c.listings} · ${formatPrice(c.avgPrice)}`}
                  max={maxCategory}
                />
              ))
            )}
          </CardContent>
        </Card>

        <Card className="gap-0 py-0">
          <CardHeader className="pt-5">
            <CardTitle>Platform activity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pb-5">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Listings by status
              </p>
              {listingStatuses.length === 0 ? (
                <p className="text-sm text-muted-foreground">No listings yet.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {listingStatuses.map(([status, count]) => (
                    <Badge key={status} variant="secondary">
                      {status}: {count}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Orders by status
              </p>
              {orderStatuses.length === 0 ? (
                <p className="text-sm text-muted-foreground">No orders yet.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {orderStatuses.map(([status, count]) => (
                    <Badge key={status} variant="secondary">
                      {status}: {count}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="gap-0 py-0">
          <CardHeader className="pt-5">
            <CardTitle>Sellers &amp; applications</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pb-5">
            {(
              [
                ["Pending sellers", data.sellersByStatus.pending, "warning"],
                ["Approved sellers", data.sellersByStatus.approved, "success"],
                ["Rejected sellers", data.sellersByStatus.rejected, "danger"],
              ] as const
            ).map(([label, count, variant]) => (
              <div key={label} className="flex items-center justify-between">
                <Badge variant={variant}>{label}</Badge>
                <span className="text-sm font-semibold">{count}</span>
              </div>
            ))}
            <div className="flex items-center justify-between border-t border-border pt-2">
              <span className="text-sm">Pending seller applications</span>
              <span className="text-sm font-semibold">{data.pendingApplications}</span>
            </div>
            <p className="pt-1 text-xs text-muted-foreground">
              Users by role — admin: {data.usersByRole.admin ?? 0} · user:{" "}
              {data.usersByRole.user ?? 0} · seller: {data.usersByRole.seller ?? 0}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
