"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Info, Lock } from "lucide-react";

import { apiFetch } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import { formatPrice } from "@/lib/format";
import { type ListingCardData } from "@/components/cards/listing-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Container } from "@/components/layout/container";

/**
 * Checkout: shipping details -> order creation (server sets the amount)
 * -> gateway initiation (server builds the session, never the client).
 */
export default function CheckoutPage() {
  const params = useParams<{ id: string }>();
  const { data, isPending } = authClient.useSession();

  const [listing, setListing] = React.useState<ListingCardData | null>(null);
  const [fullName, setFullName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [addressLine, setAddressLine] = React.useState("");
  const [city, setCity] = React.useState("");
  const [postalCode, setPostalCode] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [notice, setNotice] = React.useState("");
  const [noticeKind, setNoticeKind] = React.useState<"info" | "error">("info");
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;
    apiFetch<ListingCardData>(`/listings/${params.id}`)
      .then((l) => {
        if (!cancelled) setListing(l);
      })
      .catch((e: unknown) => {
        if (!cancelled)
          setNotice(e instanceof Error ? e.message : "This listing is not available.");
      });
    return () => {
      cancelled = true;
    };
  }, [params.id]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    setSubmitting(true);
    try {
      const order = await apiFetch<{ _id: string }>("/orders", {
        method: "POST",
        body: JSON.stringify({
          listingId: params.id,
          shippingAddress: {
            fullName: fullName.trim(),
            phone: phone.trim(),
            addressLine: addressLine.trim(),
            city: city.trim(),
            ...(postalCode.trim() ? { postalCode: postalCode.trim() } : {}),
            ...(notes.trim() ? { notes: notes.trim() } : {}),
          },
        }),
      });
      const payment = await apiFetch<{ redirectUrl: string }>("/payments/checkout", {
        method: "POST",
        body: JSON.stringify({ orderId: order._id }),
      });
      window.location.href = payment.redirectUrl;
    } catch (e) {
      setNoticeKind("error");
      setNotice(e instanceof Error ? e.message : "Checkout failed. Please try again.");
      setSubmitting(false);
    }
  }

  if (notice && !listing) {
    return (
      <Container className="py-16">
        <div className="mx-auto max-w-md rounded-xl border border-dashed border-input bg-surface px-6 py-12 text-center">
          <h1 className="text-lg font-bold text-foreground">Checkout unavailable</h1>
          <p className="mt-2 text-sm text-muted-foreground">{notice}</p>
          <Button asChild className="mt-5">
            <Link href="/browse">Browse listings</Link>
          </Button>
        </div>
      </Container>
    );
  }

  if (!listing) {
    return (
      <Container className="space-y-4 py-12" aria-busy="true">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-72 w-full max-w-xl" />
      </Container>
    );
  }

  if (isPending) {
    return (
      <Container className="py-12" aria-busy="true">
        <Skeleton className="h-72 w-full max-w-xl" />
      </Container>
    );
  }

  return (
    <Container className="max-w-3xl py-10 sm:py-14">
      <Link href={`/listings/${params.id}`} className="text-sm font-medium text-primary underline-offset-4 hover:underline">
        ← Back to listing
      </Link>
      <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
        Checkout
      </h1>

      <Card className="mt-6 gap-0 py-0">
        <CardContent className="flex items-start gap-3 p-4">
          {listing.images?.[0] ? (
            <span className="relative size-16 shrink-0 overflow-hidden rounded-lg border border-border">
              <Image src={listing.images[0]} alt="" fill sizes="64px" className="object-cover" />
            </span>
          ) : null}
          <div className="min-w-0">
            <p className="truncate font-semibold">{listing.title}</p>
            <p className="text-lg font-bold text-primary">
              {formatPrice(listing.price, listing.currency ?? "BDT")}
            </p>
          </div>
        </CardContent>
      </Card>

      {!data?.session ? (
        <Card className="mt-4 gap-0 py-0">
          <CardContent className="space-y-3 p-4">
            <p className="text-sm text-muted-foreground">
              You need to be signed in to buy this item.
            </p>
            <div className="flex gap-2">
              <Button asChild>
                <Link href={`/login?next=/checkout/${params.id}`}>Log in</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/register">Create an account</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="mt-4 gap-0 py-0">
          <CardHeader className="pt-5">
            <CardTitle>Shipping details</CardTitle>
          </CardHeader>
          <CardContent className="pb-5">
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="checkout-name">Full name</Label>
                  <Input
                    id="checkout-name"
                    required
                    maxLength={100}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="checkout-phone">Phone</Label>
                  <Input
                    id="checkout-phone"
                    type="tel"
                    required
                    maxLength={30}
                    placeholder="+8801…"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="checkout-address">Address</Label>
                <Input
                  id="checkout-address"
                  required
                  maxLength={300}
                  placeholder="House, road, area"
                  value={addressLine}
                  onChange={(e) => setAddressLine(e.target.value)}
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="checkout-city">City</Label>
                  <Input
                    id="checkout-city"
                    required
                    maxLength={100}
                    placeholder="Dhaka"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="checkout-postal">Postal code (optional)</Label>
                  <Input
                    id="checkout-postal"
                    maxLength={20}
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="checkout-notes">Notes (optional)</Label>
                <Textarea
                  id="checkout-notes"
                  rows={2}
                  maxLength={500}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
              {notice ? (
                <p
                  role="status"
                  className={
                    noticeKind === "error"
                      ? "flex items-start gap-2 rounded-lg border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-foreground"
                      : "flex items-start gap-2 rounded-lg border border-info/30 bg-info-soft px-3 py-2 text-sm text-foreground"
                  }
                >
                  <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  {notice}
                </p>
              ) : null}
              <Button type="submit" size="lg" className="w-full sm:w-auto" loading={submitting}>
                <Lock aria-hidden="true" />
                Pay {formatPrice(listing.price, listing.currency ?? "BDT")} securely
              </Button>
              <p className="text-xs text-muted-foreground">
                You will be redirected to Stripe Checkout. The amount is
                set by the server from the database — it can never be
                changed from the browser.
              </p>
            </form>
          </CardContent>
        </Card>
      )}
    </Container>
  );
}
