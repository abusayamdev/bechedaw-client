"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Clock3, LogOut, XCircle } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Container } from "@/components/layout/container";

/**
 * Seller landing (Prompt 08/12 bridge): guards by DB role from the
 * session; pending/rejected sellers see their approval status instead
 * of seller tools (SEL-001). Full seller portal lands in Prompt 15.
 */
export default function SellerDashboardPage() {
  const router = useRouter();
  const { data, isPending } = authClient.useSession();
  const rawUser = data?.user;
  const user = rawUser as
    | (typeof rawUser & {
        role?: string;
        sellerStatus?: string;
        businessName?: string;
      })
    | undefined;

  React.useEffect(() => {
    if (isPending) return;
    if (!data?.session) {
      router.replace("/login");
    } else if (user?.role === "admin") {
      router.replace("/dashboard/admin");
    } else if (user?.role !== "seller") {
      router.replace("/dashboard");
    }
  }, [isPending, data?.session, router, user?.role]);

  if (isPending) {
    return (
      <Container className="space-y-4 py-10 sm:py-14" aria-busy="true">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-40 max-w-md w-full" />
      </Container>
    );
  }

  if (!user || user.role !== "seller") return null;

  const approved = user.sellerStatus === "approved";

  return (
    <Container className="py-10 sm:py-14">
      <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
        Seller Dashboard
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Your seller account{user.businessName ? ` — ${user.businessName}` : ""}.
      </p>

      <Card className="mt-6 max-w-md gap-0 py-0">
        <CardHeader className="pt-5">
          <CardTitle>{user.name}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pb-5">
          <p className="text-sm text-muted-foreground">{user.email}</p>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">seller</Badge>
            <Badge
              variant={
                approved ? "success" : user.sellerStatus === "pending" ? "warning" : "danger"
              }
            >
              {approved
                ? "Approved seller"
                : user.sellerStatus === "pending"
                  ? "Approval pending"
                  : "Application rejected"}
            </Badge>
          </div>

          {approved ? (
            <p className="text-sm text-muted-foreground">
              Your seller tools (listings and sales) arrive with the next
              prompts.
            </p>
          ) : user.sellerStatus === "pending" ? (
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
    </Container>
  );
}
