"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Heart,
  LayoutDashboard,
  Package,
  Star,
  Store,
  UserRound,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { Skeleton } from "@/components/ui/skeleton";
import { DashboardShell, type DashboardNavItem } from "@/components/layout/dashboard-shell";

const navItems: DashboardNavItem[] = [
  { label: "Overview", href: "/dashboard/user", icon: <LayoutDashboard aria-hidden="true" /> },
  { label: "My Orders", href: "/dashboard/user/orders", icon: <Package aria-hidden="true" /> },
  { label: "My Reviews", href: "/dashboard/user/reviews", icon: <Star aria-hidden="true" /> },
  { label: "Wishlist", href: "/dashboard/user/wishlist", icon: <Heart aria-hidden="true" /> },
  { label: "Become a Seller", href: "/dashboard/user/become-seller", icon: <Store aria-hidden="true" /> },
  { label: "Profile Settings", href: "/dashboard/user/profile", icon: <UserRound aria-hidden="true" /> },
];

/**
 * Buyer dashboard area (role "user" only). Guests go to /login, admins
 * to the admin dashboard, and sellers to the seller dashboard — except
 * the wishlist, which sellers share as buyers. Buying as a seller lives
 * in the seller area's Purchases page.
 */
export default function UserDashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data, isPending } = authClient.useSession();
  const rawUser = data?.user;
  const user = rawUser as
    | (typeof rawUser & { role?: string })
    | undefined;
  const sellerOnWishlist =
    user?.role === "seller" && pathname.startsWith("/dashboard/user/wishlist");

  React.useEffect(() => {
    if (isPending) return;
    if (!data?.session) {
      router.replace("/login");
    } else if (user?.role === "admin") {
      router.replace("/dashboard/admin");
    } else if (
      user?.role === "seller" &&
      !pathname.startsWith("/dashboard/user/wishlist")
    ) {
      router.replace("/dashboard/seller");
    }
  }, [isPending, data?.session, router, user?.role, pathname]);

  if (isPending) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-4 p-4 sm:p-6 lg:p-8" aria-busy="true">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!user || (user.role === "seller" && !sellerOnWishlist)) {
    // Skeleton while redirecting sellers/admins to their own dashboards
    // (and instead of null, for instant-navigation validation).
    return (
      <div className="mx-auto w-full max-w-6xl space-y-4 p-4 sm:p-6 lg:p-8" aria-busy="true">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  const titles: Record<string, string> = {
    "/dashboard/user": "Overview",
    "/dashboard/user/orders": "My Orders",
    "/dashboard/user/reviews": "My Reviews",
    "/dashboard/user/wishlist": "Wishlist",
    "/dashboard/user/become-seller": "Become a Seller",
    "/dashboard/user/profile": "Profile Settings",
  };
  const title = titles[pathname] ?? "Overview";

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
            {user.name?.slice(0, 2).toUpperCase() ?? "US"}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">
              <Link href="/dashboard/user/profile" className="hover:text-primary">
                Profile settings
              </Link>
            </p>
          </div>
        </div>
      }
    >
      {children}
    </DashboardShell>
  );
}
