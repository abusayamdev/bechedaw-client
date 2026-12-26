"use client";

import * as React from "react";

import { authClient, dashboardPathForRole } from "@/lib/auth-client";
import { Skeleton } from "@/components/ui/skeleton";
import { Footer } from "@/components/layout/footer";
import { Navbar, type NavbarUser } from "@/components/layout/navbar";

/**
 * Session-aware site chrome for app pages: reads the Better Auth
 * session and feeds the Navbar its user (display only — the backend
 * re-verifies every request). Auth screens live outside
 * the (site) group and render without this chrome.
 */
function SiteChrome({ children }: { children: React.ReactNode }) {
  const { data } = authClient.useSession();
  const rawUser = data?.user;
  const sessionUser = rawUser as
    | (typeof rawUser & { role?: string; sellerStatus?: string })
    | undefined;

  const user: NavbarUser | null = sessionUser
    ? {
        name: sessionUser.name,
        avatarUrl: sessionUser.image ?? undefined,
        isSeller: sessionUser.role === "seller",
        role: sessionUser.role,
      }
    : null;

  return (
    <>
      {/* Navbar uses usePathname: Suspense boundary allows dynamic routes
          (e.g. /listings/[id]/edit) to prerender without a bailout error. */}
      <React.Suspense
        fallback={<div aria-hidden="true" className="h-16 border-b border-border bg-surface" />}
      >
        <Navbar
          dashboardHref={dashboardPathForRole(sessionUser?.role)}
          user={user}
          onLogout={() => {
            void authClient.signOut();
          }}
        />
      </React.Suspense>
      <main id="main-content" className="flex-1">
        <React.Suspense fallback={<div aria-busy="true" className="mx-auto w-full max-w-6xl p-4 sm:p-6"><Skeleton className="h-96 w-full" /></div>}>
          {children}
        </React.Suspense>
      </main>
      <Footer />
    </>
  );
}

export { SiteChrome };
