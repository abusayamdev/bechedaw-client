"use client";

import * as React from "react";
import { Info } from "lucide-react";

import { apiFetch } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { AvatarUpload } from "@/components/profile/avatar-upload";

interface Profile {
  name: string;
  email?: string;
  image?: string | null;
  phone?: string | null;
  address?: string | null;
  role?: string;
  sellerStatus?: string;
}

export default function ProfilePage() {
  const [profile, setProfile] = React.useState<Profile | null>(null);
  const [name, setName] = React.useState("");
  const [image, setImage] = React.useState<string | null>(null);
  const [phone, setPhone] = React.useState("");
  const [address, setAddress] = React.useState("");
  const [notice, setNotice] = React.useState("");
  const [noticeKind, setNoticeKind] = React.useState<"info" | "error">("info");
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;
    apiFetch<Profile>("/users/me")
      .then((p) => {
        if (cancelled) return;
        setProfile(p);
        setName(p?.name ?? "");
        setImage(p?.image ?? null);
        setPhone(p?.phone ?? "");
        setAddress(p?.address ?? "");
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
          <Skeleton className="h-10 w-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="max-w-md gap-0 py-0">
      <CardHeader className="pt-5">
        <CardTitle>Profile settings</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 pb-5">
        <form onSubmit={handleSubmit} className="space-y-3">
          <AvatarUpload image={image} name={name} onChanged={setImage} />
          <div className="space-y-1.5">
            <Label htmlFor="profile-name">Name</Label>
            <Input
              id="profile-name"
              required
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="profile-phone">Phone</Label>
            <Input
              id="profile-phone"
              type="tel"
              maxLength={30}
              placeholder="+8801…"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="profile-address">Address</Label>
            <Input
              id="profile-address"
              maxLength={300}
              placeholder="Your area or delivery address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Email and role ({profile.role ?? "user"}) can only be changed by an admin.
          </p>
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
