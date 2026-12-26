"use client";

import * as React from "react";
import Image from "next/image";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Circle, Info } from "lucide-react";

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

function OrderDetailContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const paymentOutcome = searchParams.get("payment") ?? "";
  const [order, setOrder] = React.useState<OrderData | null>(null);
  const [error, setError] = React.useState("");
  const [notice, setNotice] = React.useState("");
  const [rating, setRating] = React.useState(5);
  const [comment, setComment] = React.useState("");
  const [reviewed, setReviewed] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [paying, setPaying] = React.useState(false);

  async function payNow() {
    setNotice("");
    setPaying(true);
    try {
      const payment = await apiFetch<{ redirectUrl: string }>("/payments/checkout", {
        method: "POST",
        body: JSON.stringify({ orderId: params.id }),
      });
      window.location.href = payment.redirectUrl;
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
        const [orderData, myReviews] = await Promise.all([
          apiFetch<OrderData>(`/orders/${params.id}`),
          apiFetch<{ orderId: string }[]>("/reviews/me"),
        ]);
        if (!cancelled) {
          setOrder(orderData);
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

  async function act(action: "deliver" | "cancel") {
    setNotice("");
    try {
      await apiFetch(`/orders/${params.id}/${action}`, { method: "POST" });
      await load();
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Action failed.");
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

  const timeline = orderTimeline(order);
  const canReview = order.status === "delivered" && !reviewed;

  return (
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
              {order.listingImageSnapshot ? (
                <span className="relative size-16 shrink-0 overflow-hidden rounded-lg border border-border">
                  <Image src={order.listingImageSnapshot} alt="" fill sizes="64px" className="object-cover" />
                </span>
              ) : null}
              <div className="min-w-0">
                <p className="truncate font-semibold">{order.listingTitleSnapshot}</p>
                <p className="text-sm text-muted-foreground">
                  {formatPrice(order.amount, order.currency ?? "BDT")}
                </p>
                <p className="text-sm text-muted-foreground">Sold by {order.sellerName ?? "seller"}</p>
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
              {order.status === "pending" && order.paymentStatus !== "paid" ? (
                <Button loading={paying} onClick={() => void payNow()}>
                  Pay now
                </Button>
              ) : null}
              {order.status === "shipped" ? (
                <Button onClick={() => void act("deliver")}>Mark as delivered</Button>
              ) : null}
              {order.status === "pending" ? (
                <Button variant="outline" onClick={() => void act("cancel")}>
                  Cancel order
                </Button>
              ) : null}
            </div>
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
          {reviewed ? (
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
                <Label htmlFor="review-rating">Rating (1–5)</Label>
                <select
                  id="review-rating"
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="h-10 w-full rounded-lg border border-input bg-surface px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} star{n > 1 ? "s" : ""}
                    </option>
                  ))}
                </select>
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
