"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";

import { apiFetchWithMeta } from "@/lib/api-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ListingCard, ListingCardSkeleton, type ListingCardData } from "@/components/cards/listing-card";

interface Category {
  _id: string;
  name: string;
}

const selectClass =
  "h-10 w-full rounded-lg border border-input bg-surface px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export default function BrowseClient() {
  const params = useSearchParams();
  const [q, setQ] = React.useState(params.get("q") ?? "");
  const [category, setCategory] = React.useState(params.get("category") ?? "");
  const [condition, setCondition] = React.useState(params.get("condition") ?? "");
  const [location, setLocation] = React.useState(params.get("location") ?? "");
  const [minPrice, setMinPrice] = React.useState(params.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = React.useState(params.get("maxPrice") ?? "");
  const [sort, setSort] = React.useState(params.get("sort") ?? "newest");
  const [page, setPage] = React.useState(1);

  const [categories, setCategories] = React.useState<Category[]>([]);
  const [rows, setRows] = React.useState<ListingCardData[]>([]);
  const [totalPages, setTotalPages] = React.useState(1);
  const [total, setTotal] = React.useState(0);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    apiFetchWithMeta<Category[]>("/categories")
      .then(({ data }) => setCategories(Array.isArray(data) ? data : []))
      .catch(() => undefined);
  }, []);

  const load = React.useCallback(async () => {
    const qs = new URLSearchParams({ page: String(page), limit: "12", sort });
    if (q.trim()) qs.set("q", q.trim());
    if (category) qs.set("category", category);
    if (condition) qs.set("condition", condition);
    if (location.trim()) qs.set("location", location.trim());
    if (minPrice) qs.set("minPrice", minPrice);
    if (maxPrice) qs.set("maxPrice", maxPrice);
    try {
      const { data, meta } = await apiFetchWithMeta<ListingCardData[]>(`/listings?${qs}`);
      setRows(Array.isArray(data) ? data : []);
      setTotal(meta?.total ?? data.length);
      setTotalPages(meta?.totalPages ?? 1);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load listings.");
    } finally {
      setLoading(false);
    }
  }, [page, sort, q, category, condition, location, minPrice, maxPrice]);

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      const qs = new URLSearchParams({ page: String(page), limit: "12", sort });
      if (q.trim()) qs.set("q", q.trim());
      if (category) qs.set("category", category);
      if (condition) qs.set("condition", condition);
      if (location.trim()) qs.set("location", location.trim());
      if (minPrice) qs.set("minPrice", minPrice);
      if (maxPrice) qs.set("maxPrice", maxPrice);
      try {
        const { data, meta } = await apiFetchWithMeta<ListingCardData[]>(`/listings?${qs}`);
        if (cancelled) return;
        setRows(Array.isArray(data) ? data : []);
        setTotal(meta?.total ?? data.length);
        setTotalPages(meta?.totalPages ?? 1);
        setError("");
      } catch (e) {
        if (!cancelled)
          setError(e instanceof Error ? e.message : "Could not load listings.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [page, sort, q, category, condition, location, minPrice, maxPrice]);

  function applyFilters(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setPage(1);
    // Force refetch even when page is already 1.
    void load();
  }

  function clearFilters() {
    setQ("");
    setCategory("");
    setCondition("");
    setLocation("");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
    setPage(1);
    setLoading(true);
  }

  return (
    <div className="py-10 sm:py-14">
      <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
        Browse Listings
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {total} approved listing{total === 1 ? "" : "s"} available
      </p>

      <Card className="mt-6 gap-0 py-0">
        <CardContent className="p-4 sm:p-5">
          <form onSubmit={applyFilters} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1.5 lg:col-span-2">
              <Label htmlFor="browse-q">Search</Label>
              <div className="relative">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  id="browse-q"
                  type="search"
                  placeholder="Search title or description…"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="browse-category">Category</Label>
              <select
                id="browse-category"
                value={category}
                onChange={(e) => { setCategory(e.target.value); setPage(1); setLoading(true); }}
                className={selectClass}
              >
                <option value="">All categories</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="browse-sort">Sort by</Label>
              <select
                id="browse-sort"
                value={sort}
                onChange={(e) => { setSort(e.target.value); setPage(1); setLoading(true); }}
                className={selectClass}
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="price_asc">Price: low to high</option>
                <option value="price_desc">Price: high to low</option>
                <option value="popular">Most popular</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="browse-condition">Condition</Label>
              <select
                id="browse-condition"
                value={condition}
                onChange={(e) => { setCondition(e.target.value); setPage(1); setLoading(true); }}
                className={selectClass}
              >
                <option value="">Any condition</option>
                <option value="new">Brand new</option>
                <option value="like-new">Like new</option>
                <option value="used">Used</option>
                <option value="refurbished">Refurbished</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="browse-location">Location</Label>
              <Input
                id="browse-location"
                placeholder="e.g. Dhaka"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1.5">
                <Label htmlFor="browse-min">Min price</Label>
                <Input
                  id="browse-min"
                  type="number"
                  min="0"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="browse-max">Max price</Label>
                <Input
                  id="browse-max"
                  type="number"
                  min="0"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                />
              </div>
            </div>
            <div className="flex items-end gap-2">
              <Button type="submit" className="flex-1 sm:flex-none">Apply filters</Button>
              <Button type="button" variant="outline" onClick={clearFilters}>
                Clear
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {error ? (
        <p role="alert" className="mt-6 rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-foreground">
          {error}{" "}
          <button type="button" className="font-semibold text-primary underline underline-offset-4" onClick={() => { setLoading(true); void load(); }}>
            Retry
          </button>
        </p>
      ) : null}

      {loading ? (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          {Array.from({ length: 6 }).map((_, i) => (
            <ListingCardSkeleton key={i} />
          ))}
        </div>
      ) : rows.length === 0 && !error ? (
        <div className="mt-6 rounded-xl border border-dashed border-input bg-surface px-6 py-16 text-center">
          <h2 className="font-semibold text-foreground">No listings match your filters</h2>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            Try a different search term, category, or price range.
          </p>
          <Button variant="outline" className="mt-4" onClick={clearFilters}>
            Clear all filters
          </Button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((listing) => (
            <ListingCard key={listing._id} listing={listing} />
          ))}
        </div>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
        <span>
          Page {page} of {totalPages}
        </span>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1 || loading}
            onClick={() => { setLoading(true); setPage((p) => Math.max(1, p - 1)); }}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={loading || page >= totalPages}
            onClick={() => { setLoading(true); setPage((p) => p + 1); }}
          >
            Next
          </Button>
        </div>
        <Badge variant="secondary" className="hidden sm:inline-flex">
          {total} results
        </Badge>
      </div>
    </div>
  );
}
