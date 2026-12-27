"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  Shapes,
  ShoppingBag,
  Star,
  Users,
  UserCheck,
  CircleUserRound,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { DashboardShell, type DashboardNavItem } from "@/components/layout/dashboard-shell";

const navItems: DashboardNavItem[] = [
  { label: "Overview", href: "/dashboard/admin", icon: <LayoutDashboard aria-hidden="true" /> },
  { label: "Users", href: "/dashboard/admin/users", icon: <Users aria-hidden="true" /> },
  { label: "Sellers", href: "/dashboard/admin/sellers", icon: <UserCheck aria-hidden="true" /> },
  { label: "Listings", href: "/dashboard/admin/listings", icon: <ClipboardList aria-hidden="true" /> },
  { label: "Categories", href: "/dashboard/admin/categories", icon: <Shapes aria-hidden="true" /> },
  { label: "Orders", href: "/dashboard/admin/orders", icon: <ShoppingBag aria-hidden="true" /> },
  { label: "Transactions", href: "/dashboard/admin/transactions", icon: <CreditCard aria-hidden="true" /> },
  { label: "Reviews", href: "/dashboard/admin/reviews", icon: <Star aria-hidden="true" /> },
  { label: "Profile", href: "/dashboard/admin/profile", icon: <CircleUserRound aria-hidden="true" /> },
];

const titles: Record<string, string> = {
  "/dashboard/admin": "Admin Overview",
  "/dashboard/admin/users": "Manage Users",
  "/dashboard/admin/sellers": "Manage Sellers",
  "/dashboard/admin/listings": "Manage Listings",
  "/dashboard/admin/categories": "Manage Categories",
  "/dashboard/admin/orders": "Manage Orders",
  "/dashboard/admin/transactions": "Transactions",
  "/dashboard/admin/reviews": "Manage Reviews",
  "/dashboard/admin/profile": "Admin Profile",
};

/**
 * Admin area guard (client-side UX): unauthenticated → /login,
 * non-admin → denied card. Real enforcement is the backend
 * requireRole("admin") on every /api/v1/admin/* route.
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data, isPending } = authClient.useSession();
  const rawUser = data?.user;
  const user = rawUser as
    | (typeof rawUser & { role?: string })
    | undefined;

  React.useEffect(() => {
    if (!isPending && !data?.session) {
      router.replace("/login");
    }
  }, [isPending, data?.session, router]);

  if (isPending) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-4 p-4 sm:p-6 lg:p-8" aria-busy="true">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-4 p-4 sm:p-6 lg:p-8" aria-busy="true">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (user.role !== "admin") {
    return (
      <div className="mx-auto w-full max-w-md px-4 py-16">
        <Card>
          <CardContent className="space-y-4 p-6 text-center sm:p-8">
            <h1 className="text-xl font-bold text-foreground">Access denied</h1>
            <p className="text-sm text-muted-foreground">
              The admin dashboard is only available to administrator accounts.
            </p>
            <div className="flex justify-center gap-2">
              <Badge variant="outline">Signed in as {user.email}</Badge>
            </div>
            <Button
              variant="outline"
              onClick={() => {
                void authClient.signOut().then(() => router.push("/login"));
              }}
            >
              Logout
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const title = titles[pathname] ?? "Admin Dashboard";

  return (
    <DashboardShell
      navItems={navItems}
      title={title}
      profileSlot={
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground"
          >
            {user.name?.slice(0, 2).toUpperCase() ?? "AD"}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
        </div>
      }
    >
      {children}
    </DashboardShell>
  );
}
