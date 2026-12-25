"use client";

import * as React from "react";

import { apiFetch } from "@/lib/api-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface Category {
  _id: string;
  name: string;
  description?: string | null;
  image?: string | null;
  isActive: boolean;
  listingCount?: number;
}

export default function AdminCategoriesPage() {
  const [rows, setRows] = React.useState<Category[] | null>(null);
  const [notice, setNotice] = React.useState("");
  const [noticeKind, setNoticeKind] = React.useState<"info" | "error">("info");
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(null);

  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [image, setImage] = React.useState("");
  const [isActive, setIsActive] = React.useState(true);
  const [uploading, setUploading] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  const load = React.useCallback(async () => {
    try {
      const data = await apiFetch<Category[]>("/admin/categories");
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      setNoticeKind("error");
      setNotice(e instanceof Error ? e.message : "Could not load categories.");
      setRows([]);
    }
  }, []);

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await apiFetch<Category[]>("/admin/categories");
        if (!cancelled) setRows(Array.isArray(data) ? data : []);
      } catch (e) {
        if (!cancelled) {
          setNoticeKind("error");
          setNotice(e instanceof Error ? e.message : "Could not load categories.");
          setRows([]);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  function resetForm() {
    setEditingId(null);
    setName("");
    setDescription("");
    setImage("");
    setIsActive(true);
  }

  async function handleImageFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setNotice("");
    setUploading(true);
    try {
      const form = new FormData();
      form.append("image", file);
      const data = await apiFetch<{ url: string }>("/uploads/images", {
        method: "POST",
        body: form,
      });
      setImage(data.url);
    } catch (e) {
      setNoticeKind("error");
      setNotice(e instanceof Error ? e.message : "Image upload failed.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    setSaving(true);
    const body = {
      name: name.trim(),
      description: description.trim() || null,
      image: image.trim() || null,
      isActive,
    };
    try {
      if (editingId) {
        await apiFetch(`/admin/categories/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(body),
        });
        setNoticeKind("info");
        setNotice("Category updated.");
      } else {
        await apiFetch("/admin/categories", {
          method: "POST",
          body: JSON.stringify(body),
        });
        setNoticeKind("info");
        setNotice("Category created.");
      }
      resetForm();
      await load();
    } catch (e) {
      setNoticeKind("error");
      setNotice(e instanceof Error ? e.message : "Could not save the category.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setNotice("");
    try {
      await apiFetch(`/admin/categories/${id}`, { method: "DELETE" });
      setNoticeKind("info");
      setNotice("Category deleted.");
      setConfirmDeleteId(null);
      if (editingId === id) resetForm();
      await load();
    } catch (e) {
      setNoticeKind("error");
      setNotice(e instanceof Error ? e.message : "Could not delete this category.");
    }
  }

  function startEdit(c: Category) {
    setEditingId(c._id);
    setName(c.name);
    setDescription(c.description ?? "");
    setImage(c.image ?? "");
    setIsActive(c.isActive !== false);
    setNotice("");
  }

  return (
    <div className="space-y-6">
      <Card className="gap-0 py-0">
        <CardHeader className="pt-5">
          <CardTitle>{editingId ? "Edit category" : "Create category"}</CardTitle>
        </CardHeader>
        <CardContent className="pb-5">
          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="cat-name">Name</Label>
              <Input
                id="cat-name"
                required
                maxLength={60}
                placeholder="e.g. Electronics"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <span className="flex items-center gap-2 pt-7">
                <Checkbox
                  id="cat-active"
                  checked={isActive}
                  onCheckedChange={(v) => setIsActive(v === true)}
                />
                <Label htmlFor="cat-active" className="font-normal">
                  Active (visible publicly)
                </Label>
              </span>
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="cat-description">Description</Label>
              <Textarea
                id="cat-description"
                rows={2}
                maxLength={280}
                placeholder="Short description shown on the category card"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="cat-image">Image URL</Label>
              <Input
                id="cat-image"
                placeholder="https://… (or upload below)"
                value={image}
                onChange={(e) => setImage(e.target.value)}
              />
              <Input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                disabled={uploading}
                onChange={handleImageFile}
                aria-label="Upload category image"
              />
              <p className="text-xs text-muted-foreground">
                {uploading ? "Uploading image…" : "Uploads go to ImgBB (max 5 MB)."}
              </p>
            </div>
            <div className="flex gap-2 sm:col-span-2">
              <Button type="submit" loading={saving}>
                {editingId ? "Save changes" : "Create category"}
              </Button>
              {editingId ? (
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancel edit
                </Button>
              ) : null}
            </div>
          </form>
        </CardContent>
      </Card>

      {notice ? (
        <p
          role="status"
          className={
            noticeKind === "error"
              ? "rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-foreground"
              : "rounded-lg border border-info/30 bg-info-soft px-4 py-3 text-sm text-foreground"
          }
        >
          {notice}
        </p>
      ) : null}

      <div className="rounded-xl border border-border bg-surface shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Listings</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows === null ? (
              Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell colSpan={5}><Skeleton className="h-5 w-full" /></TableCell>
                </TableRow>
              ))
            ) : rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                  No categories yet — create the first one above.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((c) => (
                <TableRow key={c._id}>
                  <TableCell className="font-medium">{c.name}</TableCell>
                  <TableCell className="max-w-56 whitespace-normal text-muted-foreground">
                    {c.description ?? "—"}
                  </TableCell>
                  <TableCell>
                    <Badge variant={c.isActive ? "success" : "secondary"}>
                      {c.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell>{c.listingCount ?? 0}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Button size="sm" variant="outline" onClick={() => startEdit(c)}>
                        Edit
                      </Button>
                      {confirmDeleteId === c._id ? (
                        <Button size="sm" variant="danger" onClick={() => void handleDelete(c._id)}>
                          Confirm delete
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setConfirmDeleteId(c._id)}
                        >
                          Delete
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
