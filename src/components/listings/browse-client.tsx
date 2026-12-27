"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChevronRight, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";

import { apiFetchWithMeta } from "@/lib/api-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ListingCard, ListingCardSkeleton, type ListingCardData } from "@/components/cards/listing-card";
import { cn } from "@/lib/utils";

interface Category {
  _id: string;
  name: string;
  listingCount?: number;
}

const PAGE_SIZE = 12;

const selectClass =
  "h-10 w-full rounded-lg border border-input bg-surface px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const CONDITIONS: { value: string; label: string }[] = [
  { value: "", label: "Any condition" },
  { value: "new", label: "Brand new" },
  { value: "like-new", label: "Like new" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" },
];

const PRICE_PRESETS: { label: string; min: string; max: string }[] = [
  { label: "Under ৳15k", min: "", max: "15000" },
  { label: "৳15k–৳75k", min: "15000", max: "75000" },
  { label: "৳75k+", min: "75000", max: "" },
];

const radioRowClass =
  "flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-2.5 text-sm transition-colors hover:bg-surface-muted lg:py-1.5";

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
  const [filtersOpen, setFiltersOpen] = React.useState(false);

  React.useEffect(() => {
    apiFetchWithMeta<Category[]>("/categories")
      .then(({ data }) => setCategories(Array.isArray(data) ? data : []))
      .catch(() => undefined);
  }, []);

  const load = React.useCallback(async () => {
    const qs = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE), sort });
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
      const qs = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE), sort });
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
    setFiltersOpen(false);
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

  const allCount = categories.reduce((sum, c) => sum + (c.listingCount ?? 0), 0);
  const categoryName = categories.find((c) => c._id === category)?.name;
  const conditionLabel = CONDITIONS.find((c) => c.value === condition && c.value !== "")?.label;

  const activeChips: { label: string; clear: () => void }[] = [];
  if (q.trim()) activeChips.push({ label: `Search: ${q.trim()}`, clear: () => { setQ(""); setPage(1); setLoading(true); } });
  if (categoryName) activeChips.push({ label: `Category: ${categoryName}`, clear: () => { setCategory(""); setPage(1); setLoading(true); } });
  if (conditionLabel) activeChips.push({ label: `Condition: ${conditionLabel}`, clear: () => { setCondition(""); setPage(1); setLoading(true); } });
  if (location.trim()) activeChips.push({ label: `Location: ${location.trim()}`, clear: () => { setLocation(""); setPage(1); setLoading(true); } });
  if (minPrice || maxPrice)
    activeChips.push({
      label: `Price: ৳${minPrice || "0"}–${maxPrice ? `৳${maxPrice}` : "∞"}`,
      clear: () => { setMinPrice(""); setMaxPrice(""); setPage(1); setLoading(true); },
    });

  const showingFrom = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const showingTo = Math.min(page * PAGE_SIZE, total);
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 2,
  );

  return (
    <div className="py-8 sm:py-12">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm text-muted-foreground">
        <Link href="/" className="transition-colors hover:text-primary">
          Home
        </Link>
        <ChevronRight className="size-3.5" aria-hidden="true" />
        <span aria-current="page" className="font-medium text-foreground">
          Browse Listings
        </span>
      </nav>

      <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
        Explore Pre-Loved Finds
      </h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Discover verified electronics, furniture, vehicles, books, and home
        essentials from trusted local sellers across Bangladesh.
      </p>

      <form
        onSubmit={applyFilters}
        role="search"
        className="mt-6 flex overflow-hidden rounded-xl border border-input bg-surface shadow-sm focus-within:ring-2 focus-within:ring-ring"
      >
        <label htmlFor="browse-q" className="sr-only">
          Search listings
        </label>
        <div className="relative flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-muted-foreground"
          />
          <input
            id="browse-q"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search laptops, teak furniture, phones…"
            className="h-12 w-full bg-transparent pr-3 pl-11 text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>
        <Button type="submit" className="h-12 shrink-0 rounded-none px-4 text-base sm:px-6">
          Search
        </Button>
      </form>

      <div className="mt-6 grid gap-6 sm:mt-8 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside
          id="browse-filters-panel"
          aria-label="Listing filters"
          className={cn(!filtersOpen && "hidden", "lg:block")}
        >
          <form
            onSubmit={applyFilters}
            className="rounded-xl border border-border bg-surface p-5 shadow-sm lg:sticky lg:top-24"
          >
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-semibold text-foreground">
                <SlidersHorizontal className="size-4" aria-hidden="true" /> Filters
              </h2>
              <button
                type="button"
                onClick={clearFilters}
                className="flex items-center gap-1 text-sm font-medium text-primary transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" /> Reset all
              </button>
            </div>

            <fieldset className="mt-5">
              <legend className="text-sm font-semibold text-foreground">Category</legend>
              <div className="mt-2 space-y-0.5">
                <label className={radioRowClass}>
                  <input
                    type="radio"
                    name="browse-category"
                    checked={category === ""}
                    onChange={() => { setCategory(""); setPage(1); setLoading(true); }}
                  />
                  <span className="flex-1">All Categories</span>
                  <span className="text-xs text-muted-foreground">{allCount}</span>
                </label>
                {categories.map((c) => (
                  <label key={c._id} className={radioRowClass}>
                    <input
                      type="radio"
                      name="browse-category"
                      checked={category === c._id}
                      onChange={() => { setCategory(c._id); setPage(1); setLoading(true); }}
                    />
                    <span className="flex-1">{c.name}</span>
                    <span className="text-xs text-muted-foreground">{c.listingCount ?? 0}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="mt-6">
              <legend className="text-sm font-semibold text-foreground">Price Range (৳)</legend>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="browse-min" className="text-xs text-muted-foreground">
                    Min (৳)
                  </Label>
                  <Input
                    id="browse-min"
                    type="number"
                    min="0"
                    placeholder="0"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="browse-max" className="text-xs text-muted-foreground">
                    Max (৳)
                  </Label>
                  <Input
                    id="browse-max"
                    type="number"
                    min="0"
                    placeholder="250000"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="mt-1"
                  />
                </div>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {PRICE_PRESETS.map((p) => {
                  const active = minPrice === p.min && maxPrice === p.max;
                  return (
                    <button
                      key={p.label}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setMinPrice(active ? "" : p.min);
                        setMaxPrice(active ? "" : p.max);
                        setPage(1);
                        setLoading(true);
                      }}
                      className={cn(
                        "rounded-full border border-input bg-background px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "hover:border-primary hover:text-primary",
                      )}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="mt-6">
              <legend className="text-sm font-semibold text-foreground">Condition</legend>
              <div className="mt-2 space-y-0.5">
                {CONDITIONS.map((c) => (
                  <label key={c.value || "any"} className={radioRowClass}>
                    <input
                      type="radio"
                      name="browse-condition"
                      checked={condition === c.value}
                      onChange={() => { setCondition(c.value); setPage(1); setLoading(true); }}
                    />
                    <span>{c.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="mt-6 space-y-1.5">
              <Label htmlFor="browse-location">Location</Label>
              <Input
                id="browse-location"
                placeholder="All Bangladesh"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>

            <Button type="submit" className="mt-5 w-full">
              Apply filters
            </Button>
          </form>
        </aside>

        <section aria-label="Listings">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="lg:hidden"
                aria-expanded={filtersOpen}
                aria-controls="browse-filters-panel"
                onClick={() => setFiltersOpen((v) => !v)}
              >
                <SlidersHorizontal className="size-4" aria-hidden="true" />
                Filters
                {activeChips.length > 0 ? (
                  <span className="flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                    {activeChips.length}
                  </span>
                ) : null}
              </Button>
              <p className="text-sm text-muted-foreground" aria-live="polite">
              Showing{" "}
              <span className="font-semibold text-foreground">
                {showingFrom}–{showingTo}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-foreground">{total}</span>{" "}
              verified listings
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Label htmlFor="browse-sort" className="text-sm whitespace-nowrap">
                Sort by
              </Label>
              <select
                id="browse-sort"
                value={sort}
                onChange={(e) => { setSort(e.target.value); setPage(1); setLoading(true); }}
                className={cn(selectClass, "w-auto")}
              >
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
                <option value="price_asc">Price Low to High</option>
                <option value="price_desc">Price High to Low</option>
                <option value="popular">Most Popular</option>
              </select>
            </div>
          </div>

          {activeChips.length > 0 ? (
            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
              <span className="text-muted-foreground">Active filters:</span>
              {activeChips.map((chip) => (
                <Badge key={chip.label} variant="secondary" className="gap-1 pr-1.5">
                  {chip.label}
                  <button
                    type="button"
                    aria-label={`Remove filter ${chip.label}`}
                    onClick={chip.clear}
                    className="rounded-full p-0.5 transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <X className="size-3" aria-hidden="true" />
                  </button>
                </Badge>
              ))}
              <button
                type="button"
                onClick={clearFilters}
                className="font-medium text-primary underline-offset-4 transition-colors hover:text-primary/80 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Clear all
              </button>
            </div>
          ) : null}

          {error ? (
            <p role="alert" className="mt-6 rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-foreground">
              {error}{" "}
              <button type="button" className="font-semibold text-primary underline underline-offset-4" onClick={() => { setLoading(true); void load(); }}>
                Retry
              </button>
            </p>
          ) : null}

          {loading ? (
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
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
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {rows.map((listing) => (
                <ListingCard key={listing._id} listing={listing} />
              ))}
            </div>
          )}

          <nav aria-label="Pagination" className="mt-8 flex flex-wrap items-center justify-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1 || loading}
              onClick={() => { setLoading(true); setPage((p) => Math.max(1, p - 1)); }}
            >
              Previous
            </Button>
            {pageNumbers.flatMap((p, i) => {
              const btn = (
                <Button
                  key={p}
                  variant={p === page ? "primary" : "outline"}
                  size="sm"
                  aria-current={p === page ? "page" : undefined}
                  disabled={loading}
                  onClick={() => { setLoading(true); setPage(p); }}
                >
                  {p}
                </Button>
              );
              return i > 0 && pageNumbers[i - 1] < p - 1
                ? [
                    <span key={`gap-${p}`} className="px-1 text-muted-foreground" aria-hidden="true">
                      …
                    </span>,
                    btn,
                  ]
                : [btn];
            })}
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages || loading}
              onClick={() => { setLoading(true); setPage((p) => p + 1); }}
            >
              Next
            </Button>
          </nav>
        </section>
      </div>
    </div>
  );
}
