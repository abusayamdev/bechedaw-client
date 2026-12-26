"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  ClipboardList,
  LayoutDashboard,
  PlusCircle,
  ShoppingBag,
  ShoppingCart,
  Star,
  UserRound,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { Skeleton } from "@/components/ui/skeleton";
import { DashboardShell, type DashboardNavItem } from "@/components/layout/dashboard-shell";

const navItems: DashboardNavItem[] = [
  { label: "Overview", href: "/dashboard/seller", icon: <LayoutDashboard aria-hidden="true" /> },
  { label: "My Listings", href: "/dashboard/seller/listings", icon: <ClipboardList aria-hidden="true" /> },
  { label: "Create Listing", href: "/dashboard/seller/listings/create", icon: <PlusCircle aria-hidden="true" /> },
  { label: "My Sales", href: "/dashboard/seller/sales", icon: <ShoppingBag aria-hidden="true" /> },
  { label: "My Purchases", href: "/dashboard/seller/purchases", icon: <ShoppingCart aria-hidden="true" /> },
  { label: "My Reviews", href: "/dashboard/seller/reviews", icon: <Star aria-hidden="true" /> },
  { label: "Profile", href: "/dashboard/seller/profile", icon: <UserRound aria-hidden="true" /> },
];

/**
 * Seller area guard (client-side UX): guests → /login, admin → admin
 * dashboard, buyer → /dashboard. Backend re-verifies on every API call.
 * Pending/rejected sellers may enter this layout; their pages show the
 * approval status instead of seller tools.
 */
export default function SellerLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname() ?? ""; // shared order detail has no seller shell
  const { data, isPending } = authClient.useSession();
  const rawUser = data?.user;
  const user = rawUser as
    | (typeof rawUser & { role?: string })
    | undefined;

  React.useEffect(() => {
    if (isPending) return;
    if (!data?.session) {
      router.replace("/login");
    } else if (user?.role === "admin") {
      router.replace("/dashboard/admin");
    } else if (user?.role !== "seller") {
      router.replace("/dashboard/user");
    }
  }, [isPending, data?.session, router, user?.role]);

  if (isPending) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-4 p-4 sm:p-6 lg:p-8" aria-busy="true">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!user || user.role !== "seller") {
    // Render a skeleton instead of null so this segment is not dropped
    // from instant-navigation validation; the effect above redirects.
    return (
      <div className="mx-auto w-full max-w-6xl space-y-4 p-4 sm:p-6 lg:p-8" aria-busy="true">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  const title = (() => {
    if (pathname === "/dashboard/seller") return "Seller Overview";
    if (pathname.startsWith("/dashboard/seller/listings/create")) return "Create Listing";
    if (pathname.startsWith("/dashboard/seller/listings")) return "My Listings";
    if (pathname.startsWith("/dashboard/seller/sales")) return "My Sales";
    if (pathname.startsWith("/dashboard/seller/purchases")) return "My Purchases";
    if (pathname.startsWith("/dashboard/seller/reviews")) return "My Reviews";
    if (pathname.startsWith("/dashboard/seller/profile")) return "Seller Profile";
    return "Seller Dashboard";
  })();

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
            {user.name?.slice(0, 2).toUpperCase() ?? "SE"}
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
