"use client";

import { useRouter } from "next/navigation";
import { Clock3, LogOut, XCircle } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Seller overview (inside the seller layout/shell). Approval status is
 * shown for pending/rejected sellers; approved sellers see their account.
 * Full seller metrics will be added with the seller dashboard pages.
 */
export default function SellerOverviewPage() {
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

  // Render a skeleton instead of null while the session loads or is
  // missing — returning null drops this segment from instant navigation.
  if (isPending || !user) {
    return (
      <div className="space-y-4" aria-busy="true">
        <Skeleton className="h-40 max-w-md w-full" />
      </div>
    );
  }
  const approved = user.sellerStatus === "approved";

  return (
    <Card className="max-w-md gap-0 py-0">
      <CardHeader className="pt-5">
        <CardTitle>{user.name}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 pb-5">
        <p className="text-sm text-muted-foreground">{user.email}</p>
        {user.businessName ? (
          <p className="text-sm">
            <span className="font-medium">Business:</span> {user.businessName}
          </p>
        ) : null}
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
            Use My Listings to create and manage your products. Each listing
            is reviewed by an admin before it goes public.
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
  );
}
