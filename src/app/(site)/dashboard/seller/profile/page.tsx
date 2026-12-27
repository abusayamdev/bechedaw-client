"use client";

import * as React from "react";
import { Info } from "lucide-react";

import { apiFetch } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { AvatarUpload } from "@/components/profile/avatar-upload";

interface SellerProfile {
  name: string;
  email?: string;
  image?: string | null;
  phone?: string | null;
  address?: string | null;
  businessName?: string | null;
  businessDescription?: string | null;
}

export default function SellerProfilePage() {
  const [profile, setProfile] = React.useState<SellerProfile | null>(null);
  const [name, setName] = React.useState("");
  const [image, setImage] = React.useState<string | null>(null);
  const [phone, setPhone] = React.useState("");
  const [address, setAddress] = React.useState("");
  const [businessName, setBusinessName] = React.useState("");
  const [businessDescription, setBusinessDescription] = React.useState("");
  const [notice, setNotice] = React.useState("");
  const [noticeKind, setNoticeKind] = React.useState<"info" | "error">("info");
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;
    apiFetch<SellerProfile>("/users/me")
      .then((p) => {
        if (cancelled) return;
        setProfile(p);
        setName(p?.name ?? "");
        setImage(p?.image ?? null);
        setPhone(p?.phone ?? "");
        setAddress(p?.address ?? "");
        setBusinessName(p?.businessName ?? "");
        setBusinessDescription(p?.businessDescription ?? "");
      })
      .catch((e: unknown) => {
        if (!cancelled)
          setNotice(e instanceof Error ? e.message : "Could not load your profile.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    setSaving(true);
    try {
      await apiFetch("/users/me", {
        method: "PATCH",
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim() || null,
          address: address.trim() || null,
          businessName: businessName.trim() || null,
          businessDescription: businessDescription.trim() || null,
        }),
      });
      setNoticeKind("info");
      setNotice("Profile updated.");
    } catch (e) {
      setNoticeKind("error");
      setNotice(e instanceof Error ? e.message : "Could not update your profile.");
    } finally {
      setSaving(false);
    }
  }

  if (!profile) {
    return (
      <Card className="max-w-md gap-0 py-0" aria-busy="true">
        <CardContent className="space-y-3 p-5">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-24 w-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="max-w-md gap-0 py-0">
      <CardHeader className="pt-5">
        <CardTitle>Seller profile</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 pb-5">
        <form onSubmit={handleSubmit} className="space-y-3">
          <AvatarUpload image={image} name={name} onChanged={setImage} />
          <div className="space-y-1.5">
            <Label htmlFor="sp-business-name">Business name</Label>
            <Input
              id="sp-business-name"
              maxLength={100}
              placeholder="Your shop name"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sp-business-desc">Business description</Label>
            <Textarea
              id="sp-business-desc"
              rows={3}
              maxLength={2000}
              placeholder="What do you sell?"
              value={businessDescription}
              onChange={(e) => setBusinessDescription(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sp-name">Your name</Label>
            <Input
              id="sp-name"
              required
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sp-phone">Phone</Label>
            <Input
              id="sp-phone"
              type="tel"
              maxLength={30}
              placeholder="+8801…"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sp-address">Address</Label>
            <Input
              id="sp-address"
              maxLength={300}
              placeholder="Your area"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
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
          <Button type="submit" loading={saving}>
            Save changes
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
