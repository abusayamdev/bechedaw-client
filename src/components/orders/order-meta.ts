import type { ComponentProps } from "react";

import type { Badge } from "@/components/ui/badge";

/** Order record shape returned by the orders API. */
export interface OrderData {
  _id: string;
  buyerId: string;
  sellerId: string;
  listingId: string;
  amount: number;
  currency?: string;
  listingTitleSnapshot: string;
  listingImageSnapshot?: string | null;
  shippingAddress: {
    fullName: string;
    phone: string;
    addressLine: string;
    city: string;
    postalCode?: string;
    notes?: string;
  };
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled" | "refunded";
  paymentStatus: "unpaid" | "pending" | "paid" | "failed" | "refunded";
  shippedAt?: string | null;
  deliveredAt?: string | null;
  cancelledAt?: string | null;
  refundedAt?: string | null;
  createdAt: string;
  buyerName?: string | null;
  sellerName?: string | null;
}

export const orderStatusVariant = (
  s: OrderData["status"],
): ComponentProps<typeof Badge>["variant"] =>
  s === "delivered"
    ? "success"
    : s === "shipped" || s === "confirmed"
      ? "info"
      : s === "cancelled" || s === "refunded"
        ? "danger"
        : "warning";

export const paymentStatusVariant = (
  s: OrderData["paymentStatus"],
): ComponentProps<typeof Badge>["variant"] =>
  s === "paid"
    ? "success"
    : s === "failed" || s === "refunded"
      ? "danger"
      : s === "pending"
        ? "info"
        : "warning";

/** Ordered timeline entries shown on the order detail page. */
export function orderTimeline(order: OrderData): { label: string; at?: string | null }[] {
  return [
    { label: "Order placed", at: order.createdAt },
    { label: "Payment confirmed", at: order.paymentStatus === "paid" ? order.createdAt : null },
    { label: "Shipped by seller", at: order.shippedAt },
    { label: "Delivered", at: order.deliveredAt },
  ];
}

export function formatDate(iso?: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString();
}
