"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogOut } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Container } from "@/components/layout/container";

/**
 * Shared landing page after login. Redirects guests to /login and
 * admins to /dashboard/admin; buyers/sellers see their account here.
 */
export default function DashboardPage() {
  const router = useRouter();
  const { data, isPending } = authClient.useSession();
  const rawUser = data?.user;
  const user = rawUser as
    | (typeof rawUser & { role?: string; sellerStatus?: string })
    | undefined;

  React.useEffect(() => {
    if (isPending) return;
    if (!data?.session) {
      router.replace("/login");
    } else if (user?.role === "admin") {
      // Admins land on their own dashboard, not the generic one.
      router.replace("/dashboard/admin");
    } else {
      // The generic dashboard now lives under /dashboard/user.
      router.replace("/dashboard/user");
    }
  }, [isPending, data?.session, router, user?.role]);

  if (isPending) {
    return (
      <Container className="flex flex-col items-center gap-3 py-20">
        <Loader2 className="size-8 animate-spin text-primary" aria-hidden="true" />
        <p className="text-sm text-muted-foreground">Loading your dashboard…</p>
      </Container>
    );
  }

  if (!user) {
    return (
      <Container className="flex flex-col items-center gap-3 py-20" aria-busy="true">
        <Loader2 className="size-8 animate-spin text-primary" aria-hidden="true" />
        <p className="text-sm text-muted-foreground">Loading your dashboard…</p>
      </Container>
    );
  }

  return (
    <Container className="py-10 sm:py-14">
      <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
        Dashboard
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        You&apos;re signed in. Role dashboards arrive in the next prompts.
      </p>

      <Card className="mt-6 max-w-md">
        <CardHeader>
          <CardTitle>{user.name}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">{user.email}</p>
          <div className="flex flex-wrap gap-2">
            <Badge variant="primary">{user.role ?? "user"}</Badge>
            {user.role === "seller" ? (
              <Badge
                variant={
                  user.sellerStatus === "approved"
                    ? "success"
                    : user.sellerStatus === "pending"
                      ? "warning"
                      : "danger"
                }
              >
                Seller: {user.sellerStatus ?? "pending"}
              </Badge>
            ) : null}
          </div>
          <Button
            variant="outline"
            onClick={() => {
              void authClient.signOut().then(() => router.push("/"));
            }}
          >
            <LogOut aria-hidden="true" />
            Logout
          </Button>
        </CardContent>
      </Card>
    </Container>
  );
}
