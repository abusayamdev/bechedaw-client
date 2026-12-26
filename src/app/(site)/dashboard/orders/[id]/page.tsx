"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, Circle, Info } from "lucide-react";

import { apiFetch } from "@/lib/api-client";
import { formatPrice } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  orderStatusVariant,
  orderTimeline,
  paymentStatusVariant,
  type OrderData,
} from "@/components/orders/order-meta";
import { OrderThumb } from "@/components/orders/order-thumb";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { StarRatingInput } from "@/components/reviews/stars";

interface MeData {
  id: string;
  role?: string;
}

/**
 * Shared order detail for every role. Actions are gated by the viewer's
 * relationship to the order: the buyer pays/confirms-delivery/reviews,
 * the seller ships, and admins can cancel or refund.
 */
function OrderDetailContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const paymentOutcome = searchParams.get("payment") ?? "";
  const [order, setOrder] = React.useState<OrderData | null>(null);
  const [me, setMe] = React.useState<MeData | null>(null);
  const [error, setError] = React.useState("");
  const [notice, setNotice] = React.useState("");
  const [rating, setRating] = React.useState(5);
  const [comment, setComment] = React.useState("");
  const [reviewed, setReviewed] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [paying, setPaying] = React.useState(false);
  const [acting, setActing] = React.useState(false);
  const [confirmRefund, setConfirmRefund] = React.useState(false);
  const [confirmShip, setConfirmShip] = React.useState(false);

  async function payNow() {
    setNotice("");
    setPaying(true);
    try {
      const payment = await apiFetch<{ redirectUrl: string }>("/payments/checkout", {
        method: "POST",
        body: JSON.stringify({ orderId: params.id }),
      });
      window.location.assign(payment.redirectUrl);
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Could not start the payment.");
      setPaying(false);
    }
  }

  const load = React.useCallback(async () => {
    try {
      const [orderData, myReviews] = await Promise.all([
        apiFetch<OrderData>(`/orders/${params.id}`),
        apiFetch<{ orderId: string }[]>("/reviews/me"),
      ]);
      setOrder(orderData);
      setReviewed((myReviews ?? []).some((r) => r.orderId === params.id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load this order.");
    }
  }, [params.id]);

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [orderData, myReviews, meData] = await Promise.all([
          apiFetch<OrderData>(`/orders/${params.id}`),
          apiFetch<{ orderId: string }[]>("/reviews/me"),
          apiFetch<MeData>("/users/me").catch(() => null),
        ]);
        if (!cancelled) {
          setOrder(orderData);
          setMe(meData);
          setReviewed((myReviews ?? []).some((r) => r.orderId === params.id));
        }
      } catch (e) {
        if (!cancelled)
          setError(e instanceof Error ? e.message : "Could not load this order.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [params.id]);

  async function act(action: "ship" | "deliver" | "cancel") {
    setNotice("");
    setActing(true);
    try {
      await apiFetch(`/orders/${params.id}/${action}`, { method: "POST" });
      if (action === "ship") setConfirmShip(false);
      await load();
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Action failed.");
    } finally {
      setActing(false);
    }
  }

  async function refund() {
    setNotice("");
    setActing(true);
    try {
      await apiFetch(`/admin/orders/${params.id}/refund`, { method: "POST" });
      setNotice("Refund completed for this order.");
      setConfirmRefund(false);
      await load();
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Refund failed.");
    } finally {
      setActing(false);
    }
  }

  async function submitReview(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    setSubmitting(true);
    try {
      await apiFetch("/reviews", {
        method: "POST",
        body: JSON.stringify({
          orderId: params.id,
          rating,
          comment: comment.trim(),
        }),
      });
      setReviewed(true);
      setNotice("Review submitted — thank you for helping the community.");
      router.refresh();
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Could not submit the review.");
    } finally {
      setSubmitting(false);
    }
  }

  if (error) {
    return (
      <p role="alert" className="rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-foreground">
        {error}
      </p>
    );
  }
  if (!order) {
    return (
      <div className="space-y-4" aria-busy="true">
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  const isBuyer = Boolean(me && order.buyerId === me.id);
  const isSeller = Boolean(me && order.sellerId === me.id);
  const isAdmin = me?.role === "admin";
  const roleLabel = isAdmin
    ? "Admin view"
    : isSeller
      ? "You are the seller"
      : isBuyer
        ? "You are the buyer"
        : null;
  const backLink = isAdmin
    ? { href: "/dashboard/admin/orders", label: "Back to admin orders" }
    : isSeller
      ? { href: "/dashboard/seller/sales", label: "Back to sales" }
      : me?.role === "seller"
        ? { href: "/dashboard/seller/purchases", label: "Back to purchases" }
        : { href: "/dashboard/user/orders", label: "Back to My Orders" };

  const timeline = orderTimeline(order);
  const canReview = isBuyer && order.status === "delivered" && !reviewed;
  const canCancel =
    (isBuyer && order.status === "pending") ||
    (isAdmin && (order.status === "pending" || order.status === "confirmed"));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href={backLink.href}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {backLink.label}
        </Link>
        {roleLabel ? <Badge variant="secondary">{roleLabel}</Badge> : null}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          {paymentOutcome === "success" ? (
            <p role="status" className="rounded-lg border border-success/30 bg-success-soft px-4 py-3 text-sm font-medium text-foreground">
              Payment received — your order is confirmed.
            </p>
          ) : paymentOutcome === "fail" ? (
            <p role="alert" className="rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-foreground">
              The payment did not go through. You can try paying again below.
            </p>
          ) : paymentOutcome === "cancel" ? (
            <p role="status" className="rounded-lg border border-warning/30 bg-warning-soft px-4 py-3 text-sm text-foreground">
              Payment was cancelled. Your order is still waiting for payment.
            </p>
          ) : null}
          <Card className="gap-0 py-0">
            <CardContent className="space-y-3 p-4">
              <div className="flex items-start gap-3">
                <OrderThumb
                  src={order.listingImageSnapshot}
                  alt={order.listingTitleSnapshot}
                  className="size-16 sm:size-20"
                />
                <div className="min-w-0">
                  <p className="truncate font-semibold">{order.listingTitleSnapshot}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatPrice(order.amount, order.currency ?? "BDT")}
                  </p>
                  {order.buyerName ? (
                    <p className="text-sm text-muted-foreground">Buyer: {order.buyerName}</p>
                  ) : null}
                  <p className="text-sm text-muted-foreground">
                    Sold by {order.sellerName ?? "seller"}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge variant={orderStatusVariant(order.status)}>Status: {order.status}</Badge>
                <Badge variant={paymentStatusVariant(order.paymentStatus)}>Payment: {order.paymentStatus}</Badge>
              </div>
              <div className="rounded-lg border border-border p-3 text-sm">
                <p className="font-medium">Shipping address</p>
                <p className="mt-1 text-muted-foreground">
                  {order.shippingAddress.fullName} · {order.shippingAddress.phone}
                  <br />
                  {order.shippingAddress.addressLine}, {order.shippingAddress.city}
                </p>
              </div>
              {notice ? (
                <p role="status" className="rounded-lg border border-info/30 bg-info-soft px-3 py-2 text-sm text-foreground">
                  {notice}
                </p>
              ) : null}
              <div className="flex flex-wrap gap-2">
                {isBuyer && order.status === "pending" && order.paymentStatus !== "paid" ? (
                  <Button loading={paying} onClick={() => void payNow()}>
                    Pay now
                  </Button>
                ) : null}
                {isSeller && order.status === "confirmed" ? (
                  <Button loading={acting} onClick={() => setConfirmShip(true)}>
                    Mark as shipped
                  </Button>
                ) : null}
                {isBuyer && order.status === "shipped" ? (
                  <Button loading={acting} onClick={() => void act("deliver")}>
                    Mark as delivered
                  </Button>
                ) : null}
                {canCancel ? (
                  <Button
                    variant="outline"
                    loading={acting}
                    onClick={() => void act("cancel")}
                  >
                    Cancel order
                  </Button>
                ) : null}
                {isAdmin && order.paymentStatus === "paid" ? (
                  <Button
                    variant="outline"
                    loading={acting}
                    onClick={() => setConfirmRefund(true)}
                  >
                    Refund order
                  </Button>
                ) : null}
              </div>
              {isSeller && order.status === "shipped" ? (
                <p className="text-sm text-muted-foreground">
                  This order is on its way — the buyer confirms delivery.
                </p>
              ) : null}
              {isSeller && order.status === "pending" ? (
                <p className="text-sm text-muted-foreground">
                  Waiting for the buyer to complete payment before you can ship.
                </p>
              ) : null}
            </CardContent>
          </Card>

          <Card className="gap-0 py-0">
            <CardHeader className="pt-5">
              <CardTitle>Order timeline</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pb-5">
              {timeline.map((step, i) => (
                <div key={step.label} className="flex items-start gap-3">
                  {step.at ? (
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                  ) : (
                    <Circle className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  )}
                  <div>
                    <p className={`text-sm font-medium ${step.at ? "" : "text-muted-foreground"}`}>
                      {step.label}
                    </p>
                    {step.at ? (
                      <p className="text-xs text-muted-foreground">
                        {new Date(step.at).toLocaleString()}
                      </p>
                    ) : null}
                  </div>
                  {i < timeline.length - 1 ? (
                    <span aria-hidden="true" className="ml-1.5 h-6 w-px bg-border" />
                  ) : null}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <Card className="h-fit gap-0 py-0">
          <CardHeader className="pt-5">
            <CardTitle>Leave a review</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pb-5">
            {!isBuyer ? (
              <p className="flex items-start gap-2 text-sm text-muted-foreground">
                <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                {isSeller
                  ? "Only the buyer of this order can leave a review, after delivery."
                  : "Only the buyer of this order can leave a review."}
              </p>
            ) : reviewed ? (
              <p className="flex items-start gap-2 text-sm text-foreground">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                You have already reviewed this order.
              </p>
            ) : !canReview ? (
              <p className="flex items-start gap-2 text-sm text-muted-foreground">
                <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                Reviews open once the order is delivered.
              </p>
            ) : (
              <form onSubmit={submitReview} className="space-y-3">
                <div className="space-y-1.5">
                  <Label>Your rating</Label>
                  <StarRatingInput value={rating} onChange={setRating} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="review-comment">Comment</Label>
                  <Textarea
                    id="review-comment"
                    required
                    maxLength={1000}
                    rows={4}
                    placeholder="How was the item and the seller?"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                  />
                </div>
                <Button type="submit" loading={submitting}>
                  Submit review
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmRefund}
        onOpenChange={setConfirmRefund}
        title="Refund this order?"
        description={
          <>
            “{order.listingTitleSnapshot}” —{" "}
            {formatPrice(order.amount, order.currency ?? "BDT")} will be
            refunded to the buyer and the item will go back on sale. This
            cannot be undone.
          </>
        }
        confirmLabel="Yes, refund"
        loading={acting}
        onConfirm={() => void refund()}
      />

      <ConfirmDialog
        open={confirmShip}
        onOpenChange={setConfirmShip}
        tone="primary"
        title="Mark this order as shipped?"
        description={
          <>
            “{order.listingTitleSnapshot}” will be marked shipped and the
            buyer will be able to confirm delivery. Make sure the parcel is
            handed over before confirming.
          </>
        }
        confirmLabel="Yes, mark shipped"
        loading={acting}
        onConfirm={() => void act("ship")}
      />
    </div>
  );
}

export default function OrderDetailPage() {
  return (
    <React.Suspense
      fallback={
        <div className="space-y-4" aria-busy="true">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      }
    >
      <OrderDetailContent />
    </React.Suspense>
  );
}
