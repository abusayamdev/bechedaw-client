"use client";

import * as React from "react";
import { Camera, Loader2 } from "lucide-react";

import { apiFetch } from "@/lib/api-client";
import { Label } from "@/components/ui/label";

interface Props {
  image?: string | null;
  name?: string | null;
  onChanged: (url: string | null) => void;
}

export function AvatarUpload({ image, name, onChanged }: Props) {
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setError("");
    setBusy(true);
    try {
      const form = new FormData();
      form.append("image", file);
      const data = await apiFetch<{ url: string }>("/uploads/images", {
        method: "POST",
        body: form,
      });
      await apiFetch("/users/me", {
        method: "PATCH",
        body: JSON.stringify({ image: data.url }),
      });
      onChanged(data.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update your photo.");
    } finally {
      setBusy(false);
    }
  }

  const initials = (name ?? "?").trim().slice(0, 1).toUpperCase() || "?";

  return (
    <div className="space-y-1.5">
      <Label htmlFor="profile-image">Profile photo</Label>
      <div className="flex items-center gap-3">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={name ? `${name}'s profile photo` : "Profile photo"}
            className="size-16 rounded-full border border-border object-cover"
          />
        ) : (
          <span className="flex size-16 items-center justify-center rounded-full border border-border bg-surface-muted text-xl font-semibold text-muted-foreground">
            {initials}
          </span>
        )}
        <div className="space-y-1">
          <button
            type="button"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-input bg-background px-3 text-sm font-medium shadow-sm transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Camera className="size-4" aria-hidden="true" />
            )}
            {image ? "Change photo" : "Upload photo"}
          </button>
          <p className="text-xs text-muted-foreground">JPG or PNG, uploads immediately.</p>
          <input
            ref={inputRef}
            id="profile-image"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="sr-only"
            disabled={busy}
            onChange={(e) => {
              void handleFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </div>
      </div>
      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
