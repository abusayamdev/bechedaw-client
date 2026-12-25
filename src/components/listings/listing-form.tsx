"use client";

import * as React from "react";

import { Upload, X } from "lucide-react";

import { apiFetch } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export interface ListingFormValues {
  title: string;
  description: string;
  images: string[];
  price: number;
  categoryId: string;
  condition: string;
  location: string;
}

const selectClass =
  "h-10 w-full rounded-lg border border-input bg-surface px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/**
 * Shared create/edit listing form (shadcn Input/Button/Label/Textarea).
 * Parent owns the API call; this component validates basics and
 * surfaces server error messages inline.
 */
function ListingForm({
  categories,
  initial,
  submitLabel,
  onSubmit,
}: {
  categories: { _id: string; name: string }[];
  initial?: Partial<ListingFormValues>;
  submitLabel: string;
  onSubmit: (values: ListingFormValues) => Promise<void>;
}) {
  const [title, setTitle] = React.useState(initial?.title ?? "");
  const [description, setDescription] = React.useState(initial?.description ?? "");
  // Already-saved image URLs (edit mode) plus locally picked files.
  // Picked files only preview here; they upload to ImgBB on submit.
  const [existingUrls, setExistingUrls] = React.useState<string[]>(initial?.images ?? []);
  const [pendingFiles, setPendingFiles] = React.useState<
    { id: string; file: File; previewUrl: string }[]
  >([]);
  const [uploadError, setUploadError] = React.useState("");
  const [price, setPrice] = React.useState(initial?.price ? String(initial.price) : "");
  const [categoryId, setCategoryId] = React.useState(initial?.categoryId ?? "");
  const [condition, setCondition] = React.useState(initial?.condition ?? "used");
  const [location, setLocation] = React.useState(initial?.location ?? "");
  const [error, setError] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  function handleFiles(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) return;
    setUploadError("");
    if (existingUrls.length + pendingFiles.length + files.length > 8) {
      setUploadError("You can add up to 8 images in total.");
      return;
    }
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    for (const file of files) {
      if (!allowed.includes(file.type)) {
        setUploadError("Only JPG, PNG, WebP or GIF images are allowed.");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setUploadError(`"${file.name}" is larger than 5 MB.`);
        return;
      }
    }
    setPendingFiles((prev) => [
      ...prev,
      ...files.map((file, i) => ({
        id: `${Date.now()}-${i}-${file.name}`,
        file,
        previewUrl: URL.createObjectURL(file),
      })),
    ]);
  }

  function removePending(id: string) {
    setPendingFiles((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const totalImages = existingUrls.length + pendingFiles.length;
    const priceValue = Number(price);
    if (totalImages < 1 || totalImages > 8) {
      setError("Add between 1 and 8 images.");
      return;
    }
    if (!Number.isFinite(priceValue) || priceValue <= 0) {
      setError("Enter a valid price greater than 0.");
      return;
    }
    if (!categoryId) {
      setError("Please choose a category.");
      return;
    }
    setSubmitting(true);
    try {
      // Upload picked files to ImgBB only now, at submit time.
      const newUrls: string[] = [];
      for (const pending of pendingFiles) {
        const form = new FormData();
        form.append("image", pending.file);
        const data = await apiFetch<{ url: string }>("/uploads/images", {
          method: "POST",
          body: form,
        });
        newUrls.push(data.url);
      }
      for (const pending of pendingFiles) URL.revokeObjectURL(pending.previewUrl);
      setPendingFiles([]);
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        images: [...existingUrls, ...newUrls],
        price: priceValue,
        categoryId,
        condition,
        location: location.trim(),
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save the listing.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="listing-title">Title</Label>
        <Input
          id="listing-title"
          required
          minLength={3}
          maxLength={120}
          placeholder="e.g. iPhone 12 (128 GB) — battery health 89%"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="listing-description">Description</Label>
        <Textarea
          id="listing-description"
          required
          minLength={10}
          rows={5}
          placeholder="Describe the item, its condition, and any flaws…"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="listing-price">Price (BDT)</Label>
          <Input
            id="listing-price"
            type="number"
            required
            min="1"
            max="100000000"
            step="any"
            placeholder="e.g. 28500"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="listing-location">Location</Label>
          <Input
            id="listing-location"
            required
            maxLength={80}
            placeholder="e.g. Dhaka"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="listing-category">Category</Label>
          <select
            id="listing-category"
            required
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className={selectClass}
          >
            <option value="">Choose a category</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="listing-condition">Condition</Label>
          <select
            id="listing-condition"
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
            className={selectClass}
          >
            <option value="new">Brand new</option>
            <option value="like-new">Like new</option>
            <option value="used">Used</option>
            <option value="refurbished">Refurbished</option>
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="listing-images">Images (1–8)</Label>
        <Input
          id="listing-images"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple
          disabled={submitting}
          onChange={handleFiles}
        />
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Upload className="size-3.5 shrink-0" aria-hidden="true" />
          JPG, PNG, WebP or GIF, max 5 MB each. Photos upload when you
          submit the listing.
        </p>
        {uploadError ? (
          <p role="alert" className="text-sm font-medium text-danger">
            {uploadError}
          </p>
        ) : null}
        {existingUrls.length > 0 || pendingFiles.length > 0 ? (
          <ul className="space-y-1.5">
            {existingUrls.map((url) => (
              <li
                key={url}
                className="flex items-center gap-2 rounded-lg border border-input bg-surface px-3 py-2 text-xs"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt="" className="size-9 shrink-0 rounded object-cover" />
                <span className="min-w-0 flex-1 truncate">{url}</span>
                <button
                  type="button"
                  aria-label="Remove image"
                  onClick={() =>
                    setExistingUrls((prev) => prev.filter((u) => u !== url))
                  }
                  className="flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              </li>
            ))}
            {pendingFiles.map((pending) => (
              <li
                key={pending.id}
                className="flex items-center gap-2 rounded-lg border border-input bg-surface px-3 py-2 text-xs"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={pending.previewUrl}
                  alt=""
                  className="size-9 shrink-0 rounded object-cover"
                />
                <span className="min-w-0 flex-1 truncate">{pending.file.name}</span>
                <button
                  type="button"
                  aria-label="Remove image"
                  onClick={() => removePending(pending.id)}
                  className="flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="rounded-lg border border-danger/30 bg-danger-soft px-3 py-2.5 text-sm text-foreground">
          {error}
        </p>
      ) : null}

      <Button type="submit" size="lg" loading={submitting}>
        {submitLabel}
      </Button>
    </form>
  );
}

export { ListingForm };
