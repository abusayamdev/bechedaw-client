"use client";

import { authClient, dashboardPathForRole } from "@/lib/auth-client";
import { Footer } from "@/components/layout/footer";
import { Navbar, type NavbarUser } from "@/components/layout/navbar";

/**
 * Session-aware site chrome for app pages: reads the Better Auth
 * session and feeds the Navbar its user (display only — the backend
 * re-verifies every request, BR-CORE-01). Auth screens live outside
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
      }
    : null;

  return (
    <>
      <Navbar
        dashboardHref={dashboardPathForRole(sessionUser?.role)}
        user={user}
        onLogout={() => {
          void authClient.signOut();
        }}
      />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
    </>
  );
}

export { SiteChrome };
