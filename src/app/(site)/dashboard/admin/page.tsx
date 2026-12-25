"use client";

import * as React from "react";
import { CreditCard, ClipboardList, ShoppingBag, Users, UserCheck } from "lucide-react";

import { apiFetch } from "@/lib/api-client";
import { formatPrice } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface Analytics {
  totals: { users: number; sellers: number; listings: number; orders: number; revenue: number };
  usersByRole: Record<string, number>;
  sellersByStatus: { pending: number; approved: number; rejected: number };
  listingsByStatus: Record<string, number>;
  monthlyUsers: { _id: string; count: number }[];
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
  const maxMonthly = Math.max(1, ...data.monthlyUsers.map((m) => m.count));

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
            <CardTitle>Sellers by status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pb-5">
            {(
              [
                ["Pending", data.sellersByStatus.pending, "warning"],
                ["Approved", data.sellersByStatus.approved, "success"],
                ["Rejected", data.sellersByStatus.rejected, "danger"],
              ] as const
            ).map(([label, count, variant]) => (
              <div key={label} className="flex items-center justify-between">
                <Badge variant={variant}>{label}</Badge>
                <span className="text-sm font-semibold">{count}</span>
              </div>
            ))}
            <p className="pt-1 text-xs text-muted-foreground">
              Users by role — admin: {data.usersByRole.admin ?? 0} · user:{" "}
              {data.usersByRole.user ?? 0} · seller: {data.usersByRole.seller ?? 0}
            </p>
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
                <div key={m._id} className="flex items-center gap-3 text-sm">
                  <span className="w-16 shrink-0 text-muted-foreground">{m._id}</span>
                  <span
                    aria-hidden="true"
                    className="h-3 rounded-full bg-primary"
                    style={{ width: `${Math.max(4, (m.count / maxMonthly) * 100)}%` }}
                  />
                  <span className="font-medium">{m.count}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
