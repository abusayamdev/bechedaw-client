"use client";

import * as React from "react";
import { Star } from "lucide-react";

import { apiFetch } from "@/lib/api-client";
import { Skeleton } from "@/components/ui/skeleton";
import { Container } from "@/components/layout/container";

interface Testimonial {
  _id: string;
  reviewerName?: string | null;
  rating: number;
  comment: string;
  listingTitle?: string | null;
}

/** Customer testimonials pulled from real reviews (newest visible). */
function Testimonials() {
  const [rows, setRows] = React.useState<Testimonial[] | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    apiFetch<Testimonial[]>("/reviews/public")
      .then((data) => {
        if (!cancelled) setRows(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (!cancelled) setRows([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section aria-labelledby="testimonials-heading" className="bg-surface py-12 sm:py-16">
      <Container>
        <h2
          id="testimonials-heading"
          className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl"
        >
          What buyers are saying
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Real reviews left after delivered orders.
        </p>

        {rows === null ? (
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3" aria-busy="true">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-40 w-full" />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <p className="mt-6 rounded-xl border border-dashed border-input bg-background px-6 py-12 text-center text-sm text-muted-foreground">
            Reviews from completed orders will appear here.
          </p>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {rows.map((r) => (
              <figure
                key={r._id}
                className="flex h-full flex-col justify-between gap-4 rounded-xl border border-border bg-background p-5"
              >
                <div>
                  <div
                    className="flex items-center gap-0.5 text-warning"
                    aria-label={`${r.rating} out of 5 stars`}
                  >
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`size-4 ${i < r.rating ? "fill-current" : "text-muted-foreground/40"}`}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <blockquote className="mt-3 text-sm leading-relaxed text-foreground">
                    “{r.comment}”
                  </blockquote>
                </div>
                <figcaption className="flex items-center gap-2 border-t border-border pt-3 text-sm">
                  <span
                    aria-hidden="true"
                    className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground"
                  >
                    {(r.reviewerName ?? "?")
                      .split(" ")
                      .map((p) => p[0])
                      .filter(Boolean)
                      .slice(0, 2)
                      .join("")
                      .toUpperCase()}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-medium">
                      {r.reviewerName ?? "Verified buyer"}
                    </span>
                    {r.listingTitle ? (
                      <span className="block truncate text-xs text-muted-foreground">
                        bought {r.listingTitle}
                      </span>
                    ) : null}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}

export { Testimonials };
